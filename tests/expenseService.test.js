const { validateExpense, addExpense } = require("../src/expenseService");

describe("Expense Service Unit Tests", () => {
    test("validates a positive amount with valid category", () => {
        expect(validateExpense(500, "Food")).toBe(true);
    });

    test("rejects zero or negative amount", () => {
        expect(validateExpense(0, "Food")).toBe(false);
        expect(validateExpense(-200, "Food")).toBe(false);
    });

    test("rejects non-numeric amount", () => {
        expect(validateExpense("500", "Food")).toBe(false);
    });

    test("rejects empty or whitespace category", () => {
        expect(validateExpense(500, "")).toBe(false);
        expect(validateExpense(500, "   ")).toBe(false);
    });

    test("adds valid expense and returns confirmation message", () => {
        const expenses = [];
        expect(addExpense(1200, "Bills", expenses)).toBe("Expense Added");
        expect(expenses).toEqual([{ amount: 1200, category: "Bills" }]);
    });
});
