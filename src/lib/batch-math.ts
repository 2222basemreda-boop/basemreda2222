export function remainingBatchCost(batch: { total_cost: number | null; quantity: number; remaining_quantity: number }) {
  if (batch.total_cost == null || batch.quantity <= 0) return null;
  return batch.total_cost * batch.remaining_quantity / batch.quantity;
}

export function suppliedCalfCount(individuals: number, batches: { quantity: number }[]) {
  return individuals + batches.reduce((count, batch) => count + batch.quantity, 0);
}