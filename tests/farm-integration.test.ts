import { afterEach, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";

// Opt-in only: uses a minted staff session and removes only records created by this suite.
const enabled = process.env['RUN_FARM_INTEGRATION'] === '1';
const suite = enabled ? describe : describe.skip;
const url = process.env['VITE_SUPABASE_URL'];
const key = process.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
const session = enabled ? JSON.parse(readFileSync(`${homedir()}/.cache/lovable-auth/session.json`, 'utf8')) : null;
const batches: string[] = [];
const employees: string[] = [];
const today = () => new Date().toISOString().slice(0, 10);
const ago = (n: number) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);

async function api(path: string, method = 'GET', data?: unknown, anonymous = false) {
  if (!url || !key) throw new Error('Public project configuration is missing');
  const headers: Record<string, string> = { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=representation' };
  if (!anonymous) headers['Authorization'] = `Bearer ${session.session.access_token}`;
  const response = await fetch(`${url}/rest/v1/${path}`, { method, headers, ...(data === undefined ? {} : { body: JSON.stringify(data) }) });
  const body = await response.text();
  return { ok: response.ok, status: response.status, data: body ? JSON.parse(body) : null };
}
async function must(path: string, method = 'GET', data?: unknown) {
  const result = await api(path, method, data);
  if (!result.ok) throw new Error(`${path.split('?')[0]}: ${result.data?.message ?? result.status}`);
  return result.data;
}
async function batch() {
  const [b] = await must('calf_batches', 'POST', {
    supplier_name: `Integration ${crypto.randomUUID()}`, entry_date: ago(5), quantity: 10,
    purchase_weight: 1000, receive_weight: 950, remaining_quantity: 10, remaining_weight: 950,
    purchase_price_per_kg: 100, total_cost: 95500, expenses: 500, supplier_paid: 0,
  });
  batches.push(b.id);
  return b;
}
async function sale(id: string, quantity: number, weight: number) {
  const [s] = await must('sales', 'POST', { batch_id: id, quantity, weight, price_per_kg: 120, sale_date: today(), paid_amount: 0, payment_status: 'unpaid' });
  return s;
}
async function employee() {
  const [e] = await must('employees', 'POST', { name: `Integration ${crypto.randomUUID()}`, start_date: ago(90), attendance_start_date: ago(90), is_active: true });
  employees.push(e.id);
  return e;
}
async function attendance(id: string, first: number, last: number, absence: string | null = null) {
  const rows = [];
  for (let day = first; day >= last; day--) rows.push({ employee_id: id, work_date: ago(day), present: absence === null, absence_type: absence });
  await must('employee_attendance', 'POST', rows);
}
const balance = async (id: string) => (await must('rpc/employee_leave_breakdown', 'POST', { _employee_id: id }))[0];

suite('authenticated farm regression checks', () => {
  afterEach(async () => {
    for (const id of batches.splice(0)) {
      await must(`sales?batch_id=eq.${id}`, 'DELETE');
      await must(`batch_weighings?batch_id=eq.${id}`, 'DELETE');
      await must(`calf_batches?id=eq.${id}`, 'DELETE');
    }
    for (const id of employees.splice(0)) {
      await must(`employee_attendance?employee_id=eq.${id}`, 'DELETE');
      await must(`leave_settlements?employee_id=eq.${id}`, 'DELETE');
      await must(`employee_periods?employee_id=eq.${id}`, 'DELETE');
      await must(`employees?id=eq.${id}`, 'DELETE');
    }
  });
  test('partial batch sale deducts quantity, weight and purchase cost', async () => {
    const b = await batch();
    const s = await sale(b.id, 3, 300);
    const [r] = await must(`calf_batches?id=eq.${b.id}`);
    expect([r.remaining_quantity, r.remaining_weight, s.batch_cost]).toEqual([7, 650, 28650]);
  });
  test('quantity and weight overselling are rejected', async () => {
    const b = await batch();
    for (const [quantity, weight] of [[11, 100], [2, 1000]]) {
      const r = await api('sales', 'POST', { batch_id: b.id, quantity, weight, price_per_kg: 120, sale_date: today(), payment_status: 'unpaid' });
      expect(r.ok).toBe(false);
      expect(r.data.message).toBe('BATCH_INSUFFICIENT');
    }
  });
  test('weight updates snapshot actual remaining count and feed the next sale', async () => {
    const b = await batch();
    await sale(b.id, 3, 300);
    const [w] = await must('batch_weighings', 'POST', { batch_id: b.id, weighing_date: today(), total_weight: 700 });
    expect(w.calf_count).toBe(7);
    await sale(b.id, 2, 220);
    const [r] = await must(`calf_batches?id=eq.${b.id}`);
    expect([r.remaining_quantity, r.remaining_weight]).toEqual([5, 480]);
  });
  test('full estimated sale empties inventory and cancellation restores the exact weight', async () => {
    const b = await batch();
    const s = await sale(b.id, 10, 900);
    const [empty] = await must(`calf_batches?id=eq.${b.id}`);
    expect([empty.remaining_quantity, empty.remaining_weight]).toEqual([0, 0]);
    await must('rpc/cancel_sale', 'POST', { _sale_id: s.id, _reason: 'Integration test' });
    await must(`sales?id=eq.${s.id}`, 'DELETE');
    const [restored] = await must(`calf_batches?id=eq.${b.id}`);
    expect([restored.remaining_quantity, restored.remaining_weight]).toEqual([10, 950]);
  });
  test('20 days before leave plus 20 after return earn no full cycle', async () => {
    const e = await employee();
    await attendance(e.id, 70, 51);
    await attendance(e.id, 50, 49, 'leave');
    await attendance(e.id, 48, 29);
    const b = await balance(e.id);
    expect([b.worked_days, b.earned_days, b.remaining]).toEqual([40, 0, -2]);
    const [s] = await must('rpc/employee_current_segment', 'POST', { _employee_id: e.id });
    expect([s.segment_start, s.segment_days]).toEqual([ago(48), 20]);
  });
  test('four advanced leave days are offset by four earned after 30 return days', async () => {
    const e = await employee();
    await attendance(e.id, 70, 51);
    await attendance(e.id, 50, 47, 'leave');
    expect((await balance(e.id)).remaining).toBe(-4);
    await attendance(e.id, 46, 17);
    const b = await balance(e.id);
    expect([b.worked_days, b.earned_days, b.remaining]).toEqual([50, 4, 0]);
    const ledger = await must('rpc/employee_leave_ledger', 'POST', { _employee_id: e.id });
    expect(ledger.filter((r: { kind: string }) => r.kind === 'accrual').length).toBe(1);
  });
  test('unpaid absences neither earn leave nor reset the present-day cycle', async () => {
    const e = await employee();
    await attendance(e.id, 70, 51);
    await attendance(e.id, 50, 49, 'unpaid');
    await attendance(e.id, 48, 39);
    const b = await balance(e.id);
    expect([b.worked_days, b.earned_days, b.app_leave, b.remaining]).toEqual([30, 4, 0, 4]);
  });
  test('anonymous callers cannot read employee cycle details', async () => {
    const e = await employee();
    const r = await api('rpc/employee_current_segment', 'POST', { _employee_id: e.id }, true);
    expect(r.ok).toBe(false);
  });
});