const {
  calculateTotalIncome,
  calculateTotalExpense,
  calculateBalance
} = require("../src/finance");

describe("Personal Expense Tracker Regression Tests", () => {
  test("calculates total income correctly", () => {
    expect(calculateTotalIncome([10000, 5000])).toBe(15000);
  });

  test("calculates total expense correctly", () => {
    expect(calculateTotalExpense([2500, 1500])).toBe(4000);
  });

  test("calculates balance correctly", () => {
    expect(calculateBalance([10000], [2500])).toBe(7500);
  });

  test("calculates balance when income is zero", () => {
    expect(calculateBalance([], [2500])).toBe(-2500);
  });

  test("calculates balance when expenses are zero", () => {
    expect(calculateBalance([10000], [])).toBe(10000);
  });

  test("calculates negative balance when expenses exceed income", () => {
    expect(calculateBalance([3000], [5000])).toBe(-2000);
  });
});
