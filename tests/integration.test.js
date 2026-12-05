const { addExpense } = require("../src/expenseService");
const {
    calculateTotalIncome,
    calculateTotalExpense,
    calculateBalance
} = require("../src/finance");

describe("Personal Expense Tracker Integration Tests", () => {
    test("adds a valid expense", () => {
        const expenses = [];
        const result = addExpense(500, "Food", expenses);
        expect(result).toBe("Expense Added");
        expect(expenses).toHaveLength(1);
    });

    test("rejects an invalid expense", () => {
        const expenses = [];
        const result = addExpense(0, "Food", expenses);
        expect(result).toBe("Invalid Expense");
        expect(expenses).toHaveLength(0);
    });

    test("stores correct expense amount and category", () => {
        const expenses = [];
        addExpense(800, "Transport", expenses);
        expect(expenses[0]).toEqual({
            amount: 800,
            category: "Transport"
        });
    });

    test("does not save expense with empty category", () => {
        const expenses = [];
        addExpense(500, "   ", expenses);
        expect(expenses).toHaveLength(0);
    });

    test("calculates total income correctly", () => {
        const incomes = [5000, 3000];
        expect(calculateTotalIncome(incomes)).toBe(8000);
    });

    test("calculates total expense correctly", () => {
        const expenses = [1000, 1500];
        expect(calculateTotalExpense(expenses)).toBe(2500);
    });

    test("calculates balance using income and expense modules", () => {
        const incomes = [5000, 3000];
        const expenses = [1000, 1500];
        expect(calculateBalance(incomes, expenses)).toBe(5500);
    });

    test("returns zero balance when no transactions exist", () => {
        expect(calculateBalance([], [])).toBe(0);
    });
});
