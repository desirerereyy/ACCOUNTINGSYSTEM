// ================================
// Accounting System
// ================================

// Load transactions from localStorage
let transactions =
    JSON.parse(localStorage.getItem("transactions")) || [];

// DOM elements
const transactionForm = document.getElementById("transactionForm");
const transactionTable = document.getElementById("transactionTable");
const searchInput = document.getElementById("search");

const totalIncomeElement = document.getElementById("totalIncome");
const totalExpenseElement = document.getElementById("totalExpense");
const balanceElement = document.getElementById("balance");
const transactionCountElement =
    document.getElementById("transactionCount");

const emptyMessage = document.getElementById("emptyMessage");

// Set today's date automatically
document.getElementById("date").value =
    new Date().toISOString().split("T")[0];


// ================================
// Save transactions
// ================================

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


// ================================
// Format currency
// ================================

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP"
    }).format(amount);
}


// ================================
// Add transaction
// ================================

transactionForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const description =
        document.getElementById("description").value.trim();

    const amount =
        parseFloat(document.getElementById("amount").value);

    const type =
        document.getElementById("type").value;

    const category =
        document.getElementById("category").value;

    const date =
        document.getElementById("date").value;

    if (!description || !amount || amount <= 0 || !date) {
        alert("Please enter valid transaction information.");
        return;
    }

    const transaction = {
        id: Date.now(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    transactions.push(transaction);

    saveTransactions();

    transactionForm.reset();

    document.getElementById("date").value =
        new Date().toISOString().split("T")[0];

    updateDashboard();
    displayTransactions();

});


// ================================
// Display transactions
// ================================

function displayTransactions(searchTerm = "") {

    transactionTable.innerHTML = "";

    const filteredTransactions = transactions.filter(transaction => {

        const searchText =
            `${transaction.description}
             ${transaction.category}
             ${transaction.type}
             ${transaction.date}`.toLowerCase();

        return searchText.includes(searchTerm.toLowerCase());

    });

    if (filteredTransactions.length === 0) {
        emptyMessage.style.display = "block";
        return;
    }

    emptyMessage.style.display = "none";

    // Show newest transactions first
    filteredTransactions
        .slice()
        .reverse()
        .forEach(transaction => {

            const row = document.createElement("tr");

            const amountClass =
                transaction.type === "income"
                    ? "income"
                    : "expense";

            const amountSign =
                transaction.type === "income"
                    ? "+"
                    : "-";

            const badgeClass =
                transaction.type === "income"
                    ? "income-badge"
                    : "expense-badge";

            row.innerHTML = `
                <td>${formatDate(transaction.date)}</td>

                <td>${escapeHTML(transaction.description)}</td>

                <td>${escapeHTML(transaction.category)}</td>

                <td>
                    <span class="type-badge ${badgeClass}">
                        ${capitalize(transaction.type)}
                    </span>
                </td>

                <td class="${amountClass}">
                    ${amountSign}${formatCurrency(transaction.amount)}
                </td>

                <td>
                    <button
                        class="delete-btn"
                        onclick="deleteTransaction(${transaction.id})">
                        Delete
                    </button>
                </td>
            `;

            transactionTable.appendChild(row);
        });
}


// ================================
// Delete transaction
// ================================

function deleteTransaction(id) {

    const confirmed =
        confirm("Are you sure you want to delete this transaction?");

    if (!confirmed) {
        return;
    }

    transactions =
        transactions.filter(transaction => transaction.id !== id);

    saveTransactions();

    updateDashboard();
    displayTransactions();
}


// ================================
// Update dashboard
// ================================

function updateDashboard() {

    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {

        if (transaction.type === "income") {
            income += transaction.amount;
        }

        if (transaction.type === "expense") {
            expense += transaction.amount;
        }

    });

    const balance = income - expense;

    totalIncomeElement.textContent =
        formatCurrency(income);

    totalExpenseElement.textContent =
        formatCurrency(expense);

    balanceElement.textContent =
        formatCurrency(balance);

    transactionCountElement.textContent =
        transactions.length;

    // Change balance color
    if (balance < 0) {
        balanceElement.style.color = "#dc2626";
    } else {
        balanceElement.style.color = "#2563eb";
    }
}


// ================================
// Search
// ================================

searchInput.addEventListener("input", function () {

    displayTransactions(this.value);

});


// ================================
// Helper functions
// ================================

function formatDate(dateString) {

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}


function capitalize(text) {

    return text.charAt(0).toUpperCase() + text.slice(1);

}


function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


// ================================
// Initial load
// ================================

updateDashboard();
displayTransactions();
