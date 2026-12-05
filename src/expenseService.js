function validateExpense(amount, category) {
    if (typeof amount !== "number" || amount <= 0) {
        return false;
    }
    if (!category || category.trim() === "") {
        return false;
    }
    return true;
}

function addExpense(amount, category, expenses) {
    if (!validateExpense(amount, category)) {
        return "Invalid Expense";
    }
    expenses.push({ amount, category });
    return "Expense Added";
}

module.exports = {
    validateExpense,
    addExpense
};
