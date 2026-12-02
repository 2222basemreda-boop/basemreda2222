import { describe, expect, test } from "bun:test";
import { remainingBatchCost, suppliedCalfCount } from "../src/lib/batch-math";

describe("loose-calf purchase inventory", () => {
  test("ten calves count as ten supplied calves, not one batch", () => {
    expect(suppliedCalfCount(2, [{ quantity: 10 }, { quantity: 3 }])).toBe(15);
  });
  test("a partial sale deducts its proportional purchase cost", () => {
    expect(remainingBatchCost({ quantity: 10, remaining_quantity: 7, total_cost: 95500 })).toBe(66850);
  });
  test("fully sold inventory carries no purchase cost", () => {
    expect(remainingBatchCost({ quantity: 10, remaining_quantity: 0, total_cost: 95500 })).toBe(0);
  });
});