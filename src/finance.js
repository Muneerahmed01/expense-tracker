function calculateTotalIncome(incomes) {
    return incomes.reduce((total, amount) => total + amount, 0);
}

function calculateTotalExpense(expenses) {
    return expenses.reduce((total, amount) => total + amount, 0);
}

function calculateBalance(incomes, expenses) {
    return calculateTotalIncome(incomes) -
           calculateTotalExpense(expenses);
}

module.exports = {
    calculateTotalIncome,
    calculateTotalExpense,
    calculateBalance
};
