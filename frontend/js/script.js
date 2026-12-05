// ============================================================
//  frontend/js/script.js
//  Task 10: Frontend connected to Backend using fetch()
// ============================================================

const API_URL = 'http://localhost:5000/api/transactions';


// ============================================================
//  Signup Validation
// ============================================================
function validateSignup() {
  var name     = document.getElementById("fullname").value.trim();
  var email    = document.getElementById("email").value.trim();
  var password = document.getElementById("password").value;
  var confirm  = document.getElementById("confirm_password").value;
  var terms    = document.getElementById("terms").checked;

  if (name === "")                                             { alert("Please enter your full name.");            return false; }
  if (email === "" || !email.includes("@"))                   { alert("Please enter a valid email address.");     return false; }
  if (password.length < 6)                                    { alert("Password must be at least 6 characters."); return false; }
  if (password !== confirm)                                   { alert("Passwords do not match.");                 return false; }
  if (!terms)                                                 { alert("Accept Terms and Conditions.");            return false; }

  var user = { name: name, email: email, password: password };
  localStorage.setItem("registeredUser", JSON.stringify(user));
  alert("Registration successful! You can now login.");
  window.location.href = "login.html";
  return false;
}


// ============================================================
//  Login Validation
// ============================================================
function validateLogin() {
  var email    = document.getElementById("email").value.trim();
  var password = document.getElementById("password").value;

  if (email === "" || password === "") { alert("Please enter email and password."); return false; }

  var storedUser = localStorage.getItem("registeredUser");
  if (!storedUser) { alert("No user found. Please sign up."); return false; }

  var user = JSON.parse(storedUser);
  if (user.email === email && user.password === password) {
    localStorage.setItem("loggedInUser", user.name);
    alert("Login successful! Welcome, " + user.name);
    window.location.href = "dashboard.html";
  } else {
    alert("Incorrect email or password.");
  }
  return false;
}


// ============================================================
//  HELPER: Get Transactions from Backend API (fetch)
// ============================================================
function getTransactionsFromAPI(callback) {
  fetch(API_URL)
    .then(function(response) { return response.json(); })
    .then(function(data) {
      if (data.success) {
        callback(data.data);
      } else {
        console.error("API error:", data.message);
        callback([]);
      }
    })
    .catch(function(err) {
      console.error("Cannot connect to backend. Using localStorage.", err);
      // Fallback to localStorage if backend not running
      var local = localStorage.getItem("transactions");
      callback(local ? JSON.parse(local) : []);
    });
}


// ============================================================
//  Add / Edit Transaction using POST / PUT fetch()
// ============================================================
function addTransaction() {
  var type        = document.getElementById("type").value;
  var amountVal   = document.getElementById("amount").value;
  var category    = document.getElementById("category").value;
  var date        = document.getElementById("date").value;
  var description = document.getElementById("description").value.trim();
  var editId      = document.getElementById("edit-id").value;

  // Validation
  if (!type)                        { showError("type-error",     "Select a transaction type."); return false; }
  if (!amountVal || amountVal <= 0) { showError("amount-error",   "Amount must be > 0.");        return false; }
  if (!category)                    { showError("category-error", "Select a category.");          return false; }
  if (!date)                        { showError("date-error",     "Select a date.");              return false; }

  var body = JSON.stringify({
    type:        type,
    amount:      parseFloat(amountVal),
    category:    category,
    date:        date,
    description: description
  });

  var method = editId !== "" ? "PUT" : "POST";
  var url    = editId !== "" ? API_URL + "/" + editId : API_URL;

  // Task 10: Use fetch() to send data to backend
  fetch(url, {
    method:  method,
    headers: { "Content-Type": "application/json" },
    body:    body
  })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    if (data.success) {
      alert(data.message);
      window.location.href = "transactions.html";
    } else {
      alert("Error: " + data.message);
    }
  })
  .catch(function(err) {
    console.error("Backend not available. Saving to localStorage.", err);
    // Fallback: localStorage
    var transactions = JSON.parse(localStorage.getItem("transactions") || "[]");
    if (editId !== "") {
      var idx = transactions.findIndex(function(t) { return t.id == parseInt(editId); });
      if (idx !== -1) { transactions[idx] = Object.assign(transactions[idx], { type, amount: parseFloat(amountVal), category, date, description }); }
    } else {
      transactions.push({ id: Date.now(), type, amount: parseFloat(amountVal), category, date, description });
    }
    localStorage.setItem("transactions", JSON.stringify(transactions));
    alert("Transaction saved (offline mode).");
    window.location.href = "transactions.html";
  });

  return false;
}


// ============================================================
//  Edit: Load transaction into form
// ============================================================
function loadEditData() {
  var editId = localStorage.getItem("editTransactionId");
  if (!editId) return;

  fetch(API_URL + "/" + editId)
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (data.success) {
        var t = data.data;
        document.getElementById("edit-id").value     = t.id;
        document.getElementById("type").value        = t.type;
        document.getElementById("amount").value      = t.amount;
        document.getElementById("category").value    = t.category;
        document.getElementById("date").value        = t.date;
        document.getElementById("description").value = t.description;
        var h = document.getElementById("form-heading");
        if (h) h.textContent = "Edit Transaction";
        var b = document.getElementById("submit-btn");
        if (b) b.textContent = "Update Transaction";
      }
    })
    .catch(function() {
      // fallback localStorage
      //var transactions = JSON.parse(localStorage.getItem("transactions") || "[]");
      var t = transactions.find(function(tx) { return tx.id === parseInt(editId); });
      if (t) {
        document.getElementById("edit-id").value     = t.id;
        document.getElementById("type").value        = t.type;
        document.getElementById("amount").value      = t.amount;
        document.getElementById("category").value    = t.category;
        document.getElementById("date").value        = t.date;
        document.getElementById("description").value = t.description;
      }
    });
  localStorage.removeItem("editTransactionId");
}


// ============================================================
//  Delete Transaction using DELETE fetch()
// ============================================================
function deleteTransaction(id) {
  if (!confirm("Delete this transaction?")) return;

  fetch(API_URL + "/" + id, { method: "DELETE" })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      alert(data.message);
      renderTable();
    })
    .catch(function() {
      // fallback localStorage
      var transactions = JSON.parse(localStorage.getItem("transactions") || "[]");
      transactions = transactions.filter(function(t) { return t.id !== id; });
      localStorage.setItem("transactions", JSON.stringify(transactions));
      renderTable();
    });
}

function editTransaction(id) {
  localStorage.setItem("editTransactionId", id);
  window.location.href = "add-transaction.html";
}


// ============================================================
//  Search / Filter / Sort helpers
// ============================================================
function getFilteredSorted(transactions) {
  var searchVal = (document.getElementById("searchBox")   || {value:""}).value.trim().toLowerCase();
  var filterVal = (document.getElementById("filterType")  || {value:"all"}).value;
  var sortVal   = (document.getElementById("sortOption")  || {value:"date-desc"}).value;

  var result = transactions.slice();

  if (filterVal !== "all") result = result.filter(function(t) { return t.type.toLowerCase() === filterVal.toLowerCase(); });
  if (searchVal !== "")    result = result.filter(function(t) { return t.category.toLowerCase().includes(searchVal) || t.description.toLowerCase().includes(searchVal); });

  result.sort(function(a, b) {
    if (sortVal === "date-desc")   return new Date(b.date) - new Date(a.date);
    if (sortVal === "date-asc")    return new Date(a.date) - new Date(b.date);
    if (sortVal === "amount-desc") return b.amount - a.amount;
    if (sortVal === "amount-asc")  return a.amount - b.amount;
    return 0;
  });
  return result;
}


// ============================================================
//  Render Transaction Table (fetch from backend)
// ============================================================
function renderTable() {
  var tbody = document.getElementById("transaction-tbody");
  if (!tbody) return;

  getTransactionsFromAPI(function(allTransactions) {
    var transactions = getFilteredSorted(allTransactions);
    tbody.innerHTML = "";

    if (transactions.length === 0) {
      tbody.innerHTML = "<tr><td colspan='7' style='text-align:center;padding:20px;'>No transactions found. <a href='add-transaction.html'>Add one now</a></td></tr>";
      return;
    }

    for (var i = 0; i < transactions.length; i++) {
      var t = transactions[i];
      var color = t.type.toLowerCase() === "income" ? "color:green;" : "color:red;";
      var row = document.createElement("tr");
      row.innerHTML =
        "<td>" + (i + 1) + "</td>" +
        "<td>" + t.date + "</td>" +
        "<td style='" + color + "'><strong>" + t.type + "</strong></td>" +
        "<td>" + t.category + "</td>" +
        "<td>PKR " + parseFloat(t.amount).toFixed(2) + "</td>" +
        "<td>" + t.description + "</td>" +
        "<td>" +
          "<button onclick=\"editTransaction('" + t.id + "')\">Edit</button> " +
          "<button onclick=\"deleteTransaction('" + t.id + "')\" style='color:red;'>Delete</button>" +
        "</td>";
      tbody.appendChild(row);
    }
  });
}


// ============================================================
//  Dashboard: Summary + Category Stats + Recent + Monthly
// ============================================================
function loadDashboard() {
  var userEl = document.getElementById("welcome-user");
  if (userEl) {
    var name = localStorage.getItem("loggedInUser");
    if (name) userEl.textContent = "Welcome back, " + name + "!";
  }

  getTransactionsFromAPI(function(transactions) {
    var totalIncome  = 0;
    var totalExpense = 0;
    var stats        = {};
    var now          = new Date();
    var monthlyInc   = 0;
    var monthlyExp   = 0;

    for (var i = 0; i < transactions.length; i++) {
      var t = transactions[i];
      var d = new Date(t.date);

      if (t.type.toLowerCase() === "income") {
        totalIncome += t.amount;
        if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) monthlyInc += t.amount;
      } else {
        totalExpense += t.amount;
        if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) monthlyExp += t.amount;
        stats[t.category] = (stats[t.category] || 0) + t.amount;
      }
    }

    // All-time summary
    var incEl = document.getElementById("total-income");
    var expEl = document.getElementById("total-expenses");
    var balEl = document.getElementById("remaining-balance");
    if (incEl) incEl.textContent = "PKR " + totalIncome.toFixed(2);
    if (expEl) expEl.textContent = "PKR " + totalExpense.toFixed(2);
    if (balEl) balEl.textContent = "PKR " + (totalIncome - totalExpense).toFixed(2);

    // Monthly summary
    var monthEl = document.getElementById("monthly-summary");
    if (monthEl) {
      var mn = now.toLocaleString("default", { month: "long" });
      monthEl.innerHTML =
        "<table border='1' cellpadding='6' cellspacing='0' style='width:100%;'>" +
        "<thead><tr><th colspan='2'>" + mn + " " + now.getFullYear() + " Summary</th></tr></thead><tbody>" +
        "<tr><td>Monthly Income</td><td style='color:green;'>PKR " + monthlyInc.toFixed(2) + "</td></tr>" +
        "<tr><td>Monthly Expenses</td><td style='color:red;'>PKR " + monthlyExp.toFixed(2) + "</td></tr>" +
        "<tr><td><strong>Monthly Balance</strong></td><td><strong>PKR " + (monthlyInc - monthlyExp).toFixed(2) + "</strong></td></tr>" +
        "</tbody></table>";
    }

    // Category stats
    var catEl = document.getElementById("category-stats");
    if (catEl) {
      var keys = Object.keys(stats);
      if (keys.length === 0) { catEl.innerHTML = "<p>No expense data available.</p>"; }
      else {
        var html = "<table border='1' cellpadding='6' cellspacing='0' style='width:100%;'><thead><tr><th>Category</th><th>Total Spent (PKR)</th></tr></thead><tbody>";
        keys.forEach(function(k) { html += "<tr><td>" + k + "</td><td>PKR " + stats[k].toFixed(2) + "</td></tr>"; });
        catEl.innerHTML = html + "</tbody></table>";
      }
    }

    // Recent 5 transactions
    var recEl = document.getElementById("recent-transactions");
    if (recEl) {
      var recent = transactions.slice().sort(function(a, b) { return new Date(b.date) - new Date(a.date); }).slice(0, 5);
      if (recent.length === 0) { recEl.innerHTML = "<p>No recent transactions.</p>"; }
      else {
        var rhtml = "<table border='1' cellpadding='6' cellspacing='0' style='width:100%;'><thead><tr><th>Date</th><th>Category</th><th>Type</th><th>Amount</th></tr></thead><tbody>";
        recent.forEach(function(t) {
          var c = t.type.toLowerCase() === "income" ? "color:green;" : "color:red;";
          rhtml += "<tr><td>" + t.date + "</td><td>" + t.category + "</td><td style='" + c + "'>" + t.type + "</td><td>PKR " + parseFloat(t.amount).toFixed(2) + "</td></tr>";
        });
        recEl.innerHTML = rhtml + "</tbody></table>";
      }
    }
  });
}


// ============================================================
//  Error display helpers
// ============================================================
function showError(id, msg) { var e = document.getElementById(id); if (e) { e.textContent = msg; e.style.display = "block"; } }
function clearError(id)     { var e = document.getElementById(id); if (e) { e.textContent = "";  e.style.display = "none";  } }


// ============================================================
//  PAGE LOAD
// ============================================================
window.onload = function () {
  // Signup
  var signupForm = document.getElementById("signup-form");
  if (signupForm) signupForm.addEventListener("submit", function(e) { e.preventDefault(); validateSignup(); });

  // Login
  var loginForm = document.getElementById("login-form");
  if (loginForm) loginForm.addEventListener("submit", function(e) { e.preventDefault(); validateLogin(); });

  // Add/Edit Transaction
  var addForm = document.getElementById("add-transaction-form");
  if (addForm) {
    loadEditData();
    addForm.addEventListener("submit", function(e) { e.preventDefault(); addTransaction(); });
  }

  // Transactions page
  if (document.getElementById("transaction-tbody")) {
    renderTable();
    var s = document.getElementById("searchBox");   if (s) s.addEventListener("keyup",  function() { renderTable(); });
    var f = document.getElementById("filterType");  if (f) f.addEventListener("change", function() { renderTable(); });
    var o = document.getElementById("sortOption");  if (o) o.addEventListener("change", function() { renderTable(); });
  }

  // Dashboard
  if (document.getElementById("total-income")) loadDashboard();
};
