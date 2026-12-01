import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { invoiceTotal } from "@/lib/format";
import { remainingBatchCost, suppliedCalfCount } from "@/lib/batch-math";

export type Barn = Tables<"barns">;
export type Customer = Tables<"customers">;
export type Animal = Tables<"animals">;
export type Sale = Tables<"sales">;
export type FeedRecord = Tables<"feed_records">;
export type Treatment = Tables<"treatments">;
export type WeightRecord = Tables<"weight_records">;
export type ActivityLog = Tables<"activity_logs">;
export type Profile = Tables<"profiles">;

export type BarnRef = Pick<Barn, "id" | "name">;
export type CustomerRef = Pick<Customer, "id" | "name" | "code">;
export type AnimalRow = Animal & { barn: BarnRef | null; customer: CustomerRef | null };

const ANIMAL_SELECT = "*, barn:barns(id,name), customer:customers(id,name,code)";

function throwIf<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

export const barnsQuery = queryOptions({
  queryKey: ["barns"],
  queryFn: async () => throwIf(await supabase.from("barns").select("*").order("name")),
});

export const customersQuery = queryOptions({
  queryKey: ["customers"],
  queryFn: async () => throwIf(await supabase.from("customers").select("*").order("name")),
});

export const animalsQuery = queryOptions({
  queryKey: ["animals"],
  queryFn: async () =>
    throwIf(await supabase.from("animals").select(ANIMAL_SELECT).order("created_at", { ascending: false })) as AnimalRow[],
});

export const animalQuery = (id: string) =>
  queryOptions({
    queryKey: ["animals", id],
    queryFn: async () => {
      const [animal, weights, moves, custHist, treatments, sales] = await Promise.all([
        supabase.from("animals").select(ANIMAL_SELECT).eq("id", id).maybeSingle(),
        supabase.from("weight_records").select("*").eq("animal_id", id).order("recorded_at", { ascending: false }).order("created_at", { ascending: false }),
        supabase.from("barn_movements").select("*, from_barn:barns!barn_movements_from_barn_id_fkey(id,name), to_barn:barns!barn_movements_to_barn_id_fkey(id,name)").eq("animal_id", id).order("moved_at", { ascending: false }),
        supabase.from("animal_customer_history").select("*, customer:customers(id,name,code)").eq("animal_id", id).order("changed_at", { ascending: false }),
        supabase.from("treatments").select("*").eq("animal_id", id).order("treatment_date", { ascending: false }),
        supabase.from("sales").select("*, customer:customers(id,name,code)").eq("animal_id", id).order("sale_date", { ascending: false }),
      ]);
      const a = throwIf(animal) as AnimalRow | null;
      if (!a) return null;
      return {
        animal: a,
        weights: throwIf(weights),
        moves: throwIf(moves),
        customerHistory: throwIf(custHist),
        treatments: throwIf(treatments),
        sales: sales.error ? [] : sales.data,
      };
    },
  });

export const customerQuery = (id: string) =>
  queryOptions({
    queryKey: ["customers", id],
    queryFn: async () => {
      const [customer, animals, sales, history] = await Promise.all([
        supabase.from("customers").select("*").eq("id", id).maybeSingle(),
        supabase.from("animals").select(ANIMAL_SELECT).eq("customer_id", id).order("created_at", { ascending: false }),
        supabase.from("sales").select("*, animal:animals(id,tag_number), batch:calf_batches(id,supplier_name)").eq("customer_id", id).order("sale_date", { ascending: false }),
        supabase.from("animal_customer_history").select("*, animal:animals(id,tag_number)").eq("customer_id", id).order("changed_at", { ascending: false }).limit(50),
      ]);
      const c = throwIf(customer);
      if (!c) return null;
      return {
        customer: c,
        animals: throwIf(animals) as AnimalRow[],
        sales: sales.error ? [] : sales.data,
        history: throwIf(history),
      };
    },
  });

export const salesQuery = queryOptions({
  queryKey: ["sales"],
  queryFn: async () =>
    throwIf(
      await supabase
        .from("sales")
        .select("*, animal:animals(id,tag_number,color), batch:calf_batches(id,supplier_name), customer:customers(id,name,code,phone,address)")
        .order("sale_date", { ascending: false })
        .order("created_at", { ascending: false }),
    ),
});

export const feedQuery = queryOptions({
  queryKey: ["feed_records"],
  queryFn: async () =>
    throwIf(
      await supabase
        .from("feed_records")
        .select("*, barn:barns(id,name)")
        .order("feed_date", { ascending: false })
        .order("created_at", { ascending: false }),
    ),
});

export const treatmentsQuery = queryOptions({
  queryKey: ["treatments"],
  queryFn: async () =>
    throwIf(
      await supabase
        .from("treatments")
        .select("*, animal:animals(id,tag_number,color)")
        .order("treatment_date", { ascending: false })
        .order("created_at", { ascending: false }),
    ),
});

export const activityQuery = (limit = 100) =>
  queryOptions({
    queryKey: ["activity_logs", limit],
    queryFn: async () =>
      throwIf(await supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(limit)),
  });

export const staffQuery = queryOptions({
  queryKey: ["staff"],
  queryFn: async () => {
    const [profiles, roles] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at"),
      supabase.from("user_roles").select("user_id, role"),
    ]);
    const p = throwIf(profiles);
    const r = throwIf(roles);
    return p.map((prof) => ({ ...prof, role: r.find((x) => x.user_id === prof.id)?.role ?? null }));
  },
});

export const dashboardQuery = queryOptions({
  queryKey: ["dashboard"],
  queryFn: async () => {
    const monthStart = new Date();
    monthStart.setDate(1);
    const monthISO = monthStart.toISOString().slice(0, 10);
    const [animals, barns, sales, logs, batches] = await Promise.all([
      supabase.from("animals").select("id, status, current_weight, barn_id, tag_number, color, created_at, barn:barns(id,name)").order("created_at", { ascending: false }),
      supabase.from("barns").select("id, name, capacity").order("name"),
      supabase.from("sales").select("total_price, worker_tip, transportation, slaughtering, sale_date, payment_status, paid_amount").is("cancelled_at", null).gte("sale_date", monthISO),
      supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(8),
      supabase.from("calf_batches").select("quantity,remaining_quantity,remaining_weight,barn_id"),
    ]);
    const a = throwIf(animals);
    const b = throwIf(barns);
    const s = sales.error ? null : sales.data; // accountant-only tables may be hidden for workers
    const l = throwIf(logs);
    const batchList = throwIf(batches);
    const batchCount = batchList.reduce((n, x) => n + x.remaining_quantity, 0);

    const live = a.filter((x) => x.status !== "sold");
    const totalWeight = live.reduce((sum, x) => sum + Number(x.current_weight ?? 0), 0) + batchList.reduce((sum, x) => sum + x.remaining_weight, 0);
    const perBarn = b.map((barn) => ({
      ...barn,
      count: live.filter((x) => x.barn_id === barn.id).length + batchList.filter((x) => x.barn_id === barn.id).reduce((n, x) => n + x.remaining_quantity, 0),
    }));
    const unassigned = live.filter((x) => !x.barn_id).length + batchList.filter((x) => !x.barn_id).reduce((n, x) => n + x.remaining_quantity, 0);

    return {
      total: a.length + batchList.reduce((n, x) => n + x.quantity, 0),
      available: a.filter((x) => x.status === "available").length + batchCount,
      reserved: a.filter((x) => x.status === "reserved").length,
      sold: a.filter((x) => x.status === "sold").length + batchList.reduce((n, x) => n + x.quantity - x.remaining_quantity, 0),
      totalWeight,
      perBarn,
      unassigned,
      recentAnimals: a.slice(0, 5),
      logs: l,
      sales: s
        ? {
            count: s.length,
            total: s.reduce((sum, x) => sum + invoiceTotal(x.total_price, x.worker_tip, x.transportation, x.slaughtering), 0),
            paid: s.reduce((sum, x) => {
              const total = invoiceTotal(x.total_price, x.worker_tip, x.transportation, x.slaughtering);
              return sum + (x.payment_status === "paid" ? total : Number(x.paid_amount ?? 0));
            }, 0),
          }
        : null,
    };
  },
});

export type Supplier = Tables<"suppliers">;
export type SupplierPayment = Tables<"supplier_payments">;

export const suppliersQuery = queryOptions({
  queryKey: ["suppliers"],
  queryFn: async () => throwIf(await supabase.from("suppliers").select("*").order("name")),
});

export const supplierPaymentsQuery = queryOptions({
  queryKey: ["supplier_payments"],
  queryFn: async () =>
    throwIf(await supabase.from("supplier_payments").select("*").order("payment_date", { ascending: false }).order("created_at", { ascending: false })),
});

export type SupplierStats = {
  count: number; value: number; paid: number; remaining: number;
  monthCount: number; monthValue: number; monthPaid: number; monthRemaining: number;
};

/** Totals for one supplier: calf value = supplier costs (tied calves + loose batches), paid = paid amounts + recorded payments. */
export function supplierStats(supplierId: string, animals: Animal[], payments: SupplierPayment[], batches: CalfBatch[] = [], now = new Date()): SupplierStats {
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const mine = animals.filter((a) => a.supplier_id === supplierId);
  const myBatches = batches.filter((b) => b.supplier_id === supplierId);
  const pays = payments.filter((p) => p.supplier_id === supplierId);
  const month = mine.filter((a) => a.entry_date.startsWith(ym));
  const monthBatches = myBatches.filter((b) => b.entry_date.startsWith(ym));
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const value = sum(mine.map((a) => Number(a.supplier_cost ?? 0))) + sum(myBatches.map((b) => Number(b.total_cost ?? 0)));
  const paid = sum(mine.map((a) => Number(a.supplier_paid ?? 0))) + sum(myBatches.map((b) => Number(b.supplier_paid ?? 0))) + sum(pays.map((p) => Number(p.amount)));
  const monthValue = sum(month.map((a) => Number(a.supplier_cost ?? 0))) + sum(monthBatches.map((b) => Number(b.total_cost ?? 0)));
  const monthPaid = sum(month.map((a) => Number(a.supplier_paid ?? 0))) + sum(monthBatches.map((b) => Number(b.supplier_paid ?? 0))) + sum(pays.filter((p) => p.payment_date.startsWith(ym)).map((p) => Number(p.amount)));
  return { count: suppliedCalfCount(mine.length, myBatches), value, paid, remaining: value - paid, monthCount: suppliedCalfCount(month.length, monthBatches), monthValue, monthPaid, monthRemaining: monthValue - monthPaid };
}

/** Remaining for a single calf: its cost minus paid-on-calf and payments explicitly linked to it. */
export function calfRemaining(a: Animal, payments: SupplierPayment[]) {
  const linked = payments.filter((p) => p.animal_id === a.id).reduce((s, p) => s + Number(p.amount), 0);
  const paid = Number(a.supplier_paid ?? 0) + linked;
  return { paid, remaining: Number(a.supplier_cost ?? 0) - paid };
}

/** Remaining for a single batch: its cost minus what was paid for it at registration. */
export function batchRemaining(b: CalfBatch) {
  const paid = Number(b.supplier_paid ?? 0);
  return { paid, remaining: Number(b.total_cost ?? 0) - paid };
}

/** Purchase cost follows head count, not subsequent weight gain. */
export function batchRemainingCost(b: CalfBatch) {
  return remainingBatchCost(b);
}

/* ---------- Loose-calves batches ---------- */

export type CalfBatch = Tables<"calf_batches">;
export type BatchWeighing = Tables<"batch_weighings">;
export type CalfBatchRow = CalfBatch & { barn: BarnRef | null; supplier: Pick<Supplier, "id" | "name"> | null };

const BATCH_SELECT = "*, barn:barns(id,name), supplier:suppliers(id,name)";

export const batchesQuery = queryOptions({
  queryKey: ["calf_batches"],
  queryFn: async () => throwIf(await supabase.from("calf_batches").select(BATCH_SELECT).order("created_at", { ascending: false })) as CalfBatchRow[],
});

export const batchQuery = (id: string) =>
  queryOptions({
    queryKey: ["calf_batches", id],
    queryFn: async () => {
      const [batch, weighings, sales] = await Promise.all([
        supabase.from("calf_batches").select(BATCH_SELECT).eq("id", id).maybeSingle(),
        supabase.from("batch_weighings").select("*").eq("batch_id", id).order("weighing_date", { ascending: false }).order("created_at", { ascending: false }),
        supabase.from("sales").select("*, customer:customers(id,name,code)").eq("batch_id", id).order("sale_date", { ascending: false }).order("created_at", { ascending: false }),
      ]);
      const b = throwIf(batch) as CalfBatchRow | null;
      if (!b) return null;
      return { batch: b, weighings: throwIf(weighings), sales: sales.error ? [] : sales.data };
    },
  });
