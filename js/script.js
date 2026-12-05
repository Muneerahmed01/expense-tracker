// ============================================================
//  Personal Expense Tracker - script.js
//  Big Lab 3 + Big Lab 4: Advanced JavaScript Features
// ============================================================


// ============================================================
//  TASK 2 (Lab 3): Signup Form Validation
// ============================================================

function validateSignup() {
  var name     = document.getElementById("fullname").value.trim();
  var email    = document.getElementById("email").value.trim();
  var password = document.getElementById("password").value;
  var confirm  = document.getElementById("confirm_password").value;
  var terms    = document.getElementById("terms").checked;

  if (name === "") {
    alert("Please enter your full name.");
    return false;
  }
  if (email === "" || !email.includes("@") || !email.includes(".")) {
    alert("Please enter a valid email address.");
    return false;
  }
  if (password.length < 6) {
    alert("Password must be at least 6 characters long.");
    return false;
  }
  if (password !== confirm) {
    alert("Passwords do not match. Please try again.");
    return false;
  }
  if (!terms) {
    alert("You must accept the Terms and Conditions.");
    return false;
  }

  var user = { name: name, email: email, password: password };
  localStorage.setItem("registeredUser", JSON.stringify(user));
  alert("Registration successful! You can now login.");
  window.location.href = "login.html";
  return false;
}


// ============================================================
//  TASK 3 (Lab 3): Login Validation
// ============================================================

function validateLogin() {
  var email    = document.getElementById("email").value.trim();
  var password = document.getElementById("password").value;

  if (email === "" || password === "") {
    alert("Please enter both email and password.");
    return false;
  }

  var storedUser = localStorage.getItem("registeredUser");
  if (storedUser === null) {
    alert("No registered user found. Please sign up first.");
    return false;
  }

  var user = JSON.parse(storedUser);
  if (user.email === email && user.password === password) {
    alert("Login successful! Welcome, " + user.name);
    localStorage.setItem("loggedInUser", user.name);
    window.location.href = "dashboard.html";
  } else {
    alert("Incorrect email or password. Please try again.");
  }
  return false;
}


// ============================================================
//  HELPER: Get / Save Transactions
// ============================================================

function getTransactions() {
  var data = localStorage.getItem("transactions");
  return data === null ? [] : JSON.parse(data);
}

function saveTransactions(transactions) {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}


// ============================================================
//  TASK 1 (Lab 4): Add Transaction with Unique ID
//  TASK 10 (Lab 4): Improved Data Validation
// ============================================================

function addTransaction() {
  var type        = document.getElementById("type").value;
  var amountVal   = document.getElementById("amount").value;
  var category    = document.getElementById("category").value;
  var date        = document.getElementById("date").value;
  var description = document.getElementById("description").value.trim();
  var editId      = document.getElementById("edit-id").value;

  // TASK 10: Improved Validation
  if (type === "") {
    showError("type-error", "Please select a transaction type.");
    return false;
  } else { clearError("type-error"); }

  if (amountVal === "" || parseFloat(amountVal) <= 0) {
    showError("amount-error", "Amount must be greater than 0.");
    return false;
  } else { clearError("amount-error"); }

  if (category === "") {
    showError("category-error", "Please select a category.");
    return false;
  } else { clearError("category-error"); }

  if (date === "") {
    showError("date-error", "Please select a date.");
    return false;
  } else { clearError("date-error"); }

  var transactions = getTransactions();

  // TASK 3 (Lab 4): Edit Mode
  if (editId !== "") {
    var idx = transactions.findIndex(function(t) {
      return t.id == parseInt(editId);
    });
    if (idx !== -1) {
      transactions[idx].type        = type;
      transactions[idx].amount      = parseFloat(amountVal);
      transactions[idx].category    = category;
      transactions[idx].date        = date;
      transactions[idx].description = description;
      saveTransactions(transactions);
      alert("Transaction updated successfully!");
      window.location.href = "transactions.html";
      return false;
    }
  }

  // TASK 1 (Lab 4): Unique ID with Date.now()
  var transaction = {
    id:          Date.now(),
    type:        type,
    amount:      parseFloat(amountVal),
    category:    category,
    date:        date,
    description: description
  };

  transactions.push(transaction);
  saveTransactions(transactions);
  alert("Transaction added successfully!");
  window.location.href = "transactions.html";
  return false;
}

function showError(id, message) {
  var el = document.getElementById(id);
  if (el) { el.textContent = message; el.style.display = "block"; }
}

function clearError(id) {
  var el = document.getElementById(id);
  if (el) { el.textContent = ""; el.style.display = "none"; }
}


// ============================================================
//  TASK 3 (Lab 4): Load Transaction into Edit Form
// ============================================================

function loadEditData() {
  var editId = localStorage.getItem("editTransactionId");
  if (editId === null) return;

  var transactions = getTransactions();
  var t = transactions.find(function(tx) {
    return tx.id === parseInt(editId);
  });

  if (t) {
    document.getElementById("edit-id").value      = t.id;
    document.getElementById("type").value         = t.type;
    document.getElementById("amount").value       = t.amount;
    document.getElementById("category").value     = t.category;
    document.getElementById("date").value         = t.date;
    document.getElementById("description").value  = t.description;

    var heading = document.getElementById("form-heading");
    if (heading) heading.textContent = "Edit Transaction";

    var btn = document.getElementById("submit-btn");
    if (btn) btn.textContent = "Update Transaction";
  }
  localStorage.removeItem("editTransactionId");
}


// ============================================================
//  TASK 2 (Lab 4): Delete Transaction
// ============================================================

function deleteTransaction(id) {
  var confirmed = confirm("Are you sure you want to delete this transaction?");
  if (!confirmed) return;

  var transactions = getTransactions();
  var updated = transactions.filter(function(t) {
    return t.id !== id;
  });
  saveTransactions(updated);
  renderTable();
}


// ============================================================
//  TASK 3 (Lab 4): Edit Button Click
// ============================================================

function editTransaction(id) {
  localStorage.setItem("editTransactionId", id);
  window.location.href = "add-transaction.html";
}


// ============================================================
//  TASK 4: Search  |  TASK 5: Filter  |  TASK 6: Sort
// ============================================================

function getFilteredSortedTransactions() {
  var transactions = getTransactions();

  // TASK 4: Search
  var searchEl = document.getElementById("searchBox");
  var searchVal = searchEl ? searchEl.value.trim().toLowerCase() : "";

  // TASK 5: Filter by type
  var filterEl = document.getElementById("filterType");
  var filterVal = filterEl ? filterEl.value : "all";

  // TASK 6: Sort
  var sortEl = document.getElementById("sortOption");
  var sortVal = sortEl ? sortEl.value : "date-desc";

  var result = transactions.slice();

  // Apply filter
  if (filterVal !== "all") {
    result = result.filter(function(t) {
      return t.type.toLowerCase() === filterVal.toLowerCase();
    });
  }

  // Apply search (category or description)
  if (searchVal !== "") {
    result = result.filter(function(t) {
      return t.category.toLowerCase().includes(searchVal) ||
             t.description.toLowerCase().includes(searchVal);
    });
  }

  // Apply sort
  result.sort(function(a, b) {
    if (sortVal === "date-desc") {
      return new Date(b.date) - new Date(a.date);
    } else if (sortVal === "date-asc") {
      return new Date(a.date) - new Date(b.date);
    } else if (sortVal === "amount-desc") {
      return b.amount - a.amount;
    } else if (sortVal === "amount-asc") {
      return a.amount - b.amount;
    }
    return 0;
  });

  return result;
}


// ============================================================
//  Render Transaction Table
// ============================================================

function renderTable() {
  var tbody = document.getElementById("transaction-tbody");
  if (tbody === null) return;

  var transactions = getFilteredSortedTransactions();
  tbody.innerHTML = "";

  if (transactions.length === 0) {
    var emptyRow = document.createElement("tr");
    emptyRow.innerHTML = "<td colspan='7' style='text-align:center; padding:20px;'>No transactions found. <a href='add-transaction.html'>Add one now</a></td>";
    tbody.appendChild(emptyRow);
    return;
  }

  for (var i = 0; i < transactions.length; i++) {
    var t = transactions[i];
    var row = document.createElement("tr");

    var typeColor = t.type.toLowerCase() === "income" ? "color:green;" : "color:red;";

    row.innerHTML =
      "<td>" + (i + 1) + "</td>" +
      "<td>" + t.date + "</td>" +
      "<td style='" + typeColor + "'><strong>" + t.type + "</strong></td>" +
      "<td>" + t.category + "</td>" +
      "<td>PKR " + t.amount.toFixed(2) + "</td>" +
      "<td>" + t.description + "</td>" +
      "<td>" +
        "<button onclick='editTransaction(" + t.id + ")'>Edit</button> " +
        "<button onclick='deleteTransaction(" + t.id + ")' style='color:red;'>Delete</button>" +
      "</td>";

    tbody.appendChild(row);
  }
}


// ============================================================
//  TASK 7: Category Statistics
// ============================================================

function loadCategoryStats() {
  var el = document.getElementById("category-stats");
  if (el === null) return;

  var transactions = getTransactions();
  var stats = {};

  for (var i = 0; i < transactions.length; i++) {
    var t = transactions[i];
    if (t.type.toLowerCase() === "expense") {
      if (stats[t.category] === undefined) {
        stats[t.category] = 0;
      }
      stats[t.category] += t.amount;
    }
  }

  var keys = Object.keys(stats);

  if (keys.length === 0) {
    el.innerHTML = "<p>No expense data available.</p>";
    return;
  }

  var html = "<table border='1' cellpadding='6' cellspacing='0' style='width:100%;'>" +
             "<thead><tr><th>Category</th><th>Total Spent (PKR)</th></tr></thead><tbody>";

  for (var j = 0; j < keys.length; j++) {
    html += "<tr><td>" + keys[j] + "</td><td>PKR " + stats[keys[j]].toFixed(2) + "</td></tr>";
  }

  html += "</tbody></table>";
  el.innerHTML = html;
}


// ============================================================
//  TASK 8: Recent Transactions (latest 5)
// ============================================================

function loadRecentTransactions() {
  var el = document.getElementById("recent-transactions");
  if (el === null) return;

  var transactions = getTransactions();

  // Sort by date descending and take latest 5
  var recent = transactions.slice().sort(function(a, b) {
    return new Date(b.date) - new Date(a.date);
  }).slice(0, 5);

  if (recent.length === 0) {
    el.innerHTML = "<p>No recent transactions.</p>";
    return;
  }

  var html = "<table border='1' cellpadding='6' cellspacing='0' style='width:100%;'>" +
             "<thead><tr><th>Date</th><th>Category</th><th>Type</th><th>Amount (PKR)</th></tr></thead><tbody>";

  for (var i = 0; i < recent.length; i++) {
    var t = recent[i];
    var color = t.type.toLowerCase() === "income" ? "color:green;" : "color:red;";
    html += "<tr>" +
            "<td>" + t.date + "</td>" +
            "<td>" + t.category + "</td>" +
            "<td style='" + color + "'>" + t.type + "</td>" +
            "<td>PKR " + t.amount.toFixed(2) + "</td>" +
            "</tr>";
  }

  html += "</tbody></table>";
  el.innerHTML = html;
}


// ============================================================
//  TASK 9: Monthly Summary
// ============================================================

function loadMonthlySummary() {
  var el = document.getElementById("monthly-summary");
  if (el === null) return;

  var transactions = getTransactions();
  var now      = new Date();
  var curMonth = now.getMonth();
  var curYear  = now.getFullYear();

  var monthlyIncome  = 0;
  var monthlyExpense = 0;

  for (var i = 0; i < transactions.length; i++) {
    var t = transactions[i];
    var d = new Date(t.date);
    if (d.getMonth() === curMonth && d.getFullYear() === curYear) {
      if (t.type.toLowerCase() === "income") {
        monthlyIncome += t.amount;
      } else {
        monthlyExpense += t.amount;
      }
    }
  }

  var monthlyBalance = monthlyIncome - monthlyExpense;
  var monthName = now.toLocaleString("default", { month: "long" });

  el.innerHTML =
    "<table border='1' cellpadding='6' cellspacing='0' style='width:100%;'>" +
    "<thead><tr><th colspan='2'>" + monthName + " " + curYear + " Summary</th></tr></thead>" +
    "<tbody>" +
    "<tr><td>Monthly Income</td><td style='color:green;'>PKR " + monthlyIncome.toFixed(2) + "</td></tr>" +
    "<tr><td>Monthly Expenses</td><td style='color:red;'>PKR " + monthlyExpense.toFixed(2) + "</td></tr>" +
    "<tr><td><strong>Monthly Balance</strong></td><td><strong>PKR " + monthlyBalance.toFixed(2) + "</strong></td></tr>" +
    "</tbody></table>";
}


// ============================================================
//  TASK 7 (Lab 3): Dashboard Summary (All-time)
// ============================================================

function loadDashboard() {
  var incomeEl  = document.getElementById("total-income");
  var expenseEl = document.getElementById("total-expenses");
  var balanceEl = document.getElementById("remaining-balance");
  var userEl    = document.getElementById("welcome-user");

  if (userEl !== null) {
    var loggedIn = localStorage.getItem("loggedInUser");
    if (loggedIn !== null) {
      userEl.textContent = "Welcome back, " + loggedIn + "!";
    }
  }

  if (incomeEl === null) return;

  var transactions = getTransactions();
  var totalIncome  = 0;
  var totalExpense = 0;

  for (var i = 0; i < transactions.length; i++) {
    var t = transactions[i];
    if (t.type.toLowerCase() === "income") {
      totalIncome += t.amount;
    } else {
      totalExpense += t.amount;
    }
  }

  var balance = totalIncome - totalExpense;
  incomeEl.textContent  = "PKR " + totalIncome.toFixed(2);
  expenseEl.textContent = "PKR " + totalExpense.toFixed(2);
  balanceEl.textContent = "PKR " + balance.toFixed(2);

  // Load Lab 4 dashboard sections
  loadCategoryStats();
  loadRecentTransactions();
  loadMonthlySummary();
}


// ============================================================
//  PAGE LOAD: Detect page and run correct functions
// ============================================================

window.onload = function () {

  // Signup page
  var signupForm = document.getElementById("signup-form");
  if (signupForm !== null) {
    signupForm.addEventListener("submit", function(e) {
      e.preventDefault();
      validateSignup();
    });
  }

  // Login page
  var loginForm = document.getElementById("login-form");
  if (loginForm !== null) {
    loginForm.addEventListener("submit", function(e) {
      e.preventDefault();
      validateLogin();
    });
  }

  // Add / Edit Transaction page
  var addForm = document.getElementById("add-transaction-form");
  if (addForm !== null) {
    loadEditData();
    addForm.addEventListener("submit", function(e) {
      e.preventDefault();
      addTransaction();
    });
  }

  // Transactions page
  var tbody = document.getElementById("transaction-tbody");
  if (tbody !== null) {
    renderTable();

    // TASK 4: Search live
    var searchBox = document.getElementById("searchBox");
    if (searchBox) {
      searchBox.addEventListener("keyup", function() { renderTable(); });
    }

    // TASK 5: Filter live
    var filterType = document.getElementById("filterType");
    if (filterType) {
      filterType.addEventListener("change", function() { renderTable(); });
    }

    // TASK 6: Sort live
    var sortOption = document.getElementById("sortOption");
    if (sortOption) {
      sortOption.addEventListener("change", function() { renderTable(); });
    }
  }

  // Dashboard page
  var dashIncome = document.getElementById("total-income");
  if (dashIncome !== null) {
    loadDashboard();
  }

};
