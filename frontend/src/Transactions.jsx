import { useEffect, useState } from "react";

const API = "http://localhost:8084/api/transactions";

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadTransactions() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Unable to load transactions");
      }

      const data = await response.json();
      setTransactions(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage("Cannot connect to Transaction Service. Please check whether it is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  const filteredTransactions = transactions.filter((transaction) => {
    const accountNumber = String(transaction.accountNumber || "");

    const matchesSearch = accountNumber
      .toLowerCase()
      .includes(search.toLowerCase().trim());

    const matchesFilter =
      filter === "ALL" ||
      transaction.transactionType === filter;

    return matchesSearch && matchesFilter;
  });

  const totalDeposits = transactions
    .filter((t) => t.transactionType === "DEPOSIT")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const totalWithdrawals = transactions
    .filter((t) => t.transactionType === "WITHDRAWAL")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  const formatDate = (dateValue) => {
    if (!dateValue) return "—";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getTransactionClass = (type) => {
    if (type === "DEPOSIT" || type === "TRANSFER_CREDIT") {
      return "transaction-deposit";
    }

    if (type === "WITHDRAWAL" || type === "TRANSFER_DEBIT") {
      return "transaction-withdrawal";
    }

    return "transaction-other";
  };

  return (
    <section className="transactions-page">

      {/* Page Heading */}
      <div className="transactions-heading">
        <div>
          <h1>Transaction History</h1>
          <p>View and track all your banking transactions.</p>
        </div>

        <button
          type="button"
          className="transactions-refresh"
          onClick={loadTransactions}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="transaction-summary">

        <div className="transaction-summary-card">
          <div className="transaction-card-icon total-icon">
            ⇄
          </div>
          <div>
            <p>Total Transactions</p>
            <h2>{transactions.length}</h2>
          </div>
        </div>

        <div className="transaction-summary-card">
          <div className="transaction-card-icon deposit-icon">
            ↓
          </div>
          <div>
            <p>Total Deposits</p>
            <h2 className="deposit-amount">
              ₹{formatAmount(totalDeposits)}
            </h2>
          </div>
        </div>

        <div className="transaction-summary-card">
          <div className="transaction-card-icon withdrawal-icon">
            ↑
          </div>
          <div>
            <p>Total Withdrawals</p>
            <h2 className="withdrawal-amount">
              ₹{formatAmount(totalWithdrawals)}
            </h2>
          </div>
        </div>

      </div>

      {/* Transaction List */}
      <div className="transactions-content">

        <div className="transactions-list-heading">
          <div>
            <h2>All Transactions</h2>
            <p>
              Showing {filteredTransactions.length} of {transactions.length} transactions
            </p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="transactions-toolbar">

          <div className="transaction-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search account number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="transaction-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="ALL">All Transactions</option>
            <option value="DEPOSIT">Deposits</option>
            <option value="WITHDRAWAL">Withdrawals</option>
            <option value="TRANSFER_DEBIT">Transfer Debits</option>
            <option value="TRANSFER_CREDIT">Transfer Credits</option>
          </select>

        </div>

        {message && (
          <div className="transactions-error">
            {message}
          </div>
        )}

        {loading ? (
          <div className="transactions-empty">
            Loading transactions...
          </div>
        ) : (
          <div className="transactions-table-wrapper">

            <table className="transactions-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Account Number</th>
                  <th>Transaction Type</th>
                  <th>Amount</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id}>

                    <td className="transaction-id">
                      #{transaction.id}
                    </td>

                    <td className="transaction-account">
                      {transaction.accountNumber}
                    </td>

                    <td>
                      <span className={`transaction-type ${getTransactionClass(transaction.transactionType)}`}>
                        {String(transaction.transactionType || "OTHER").replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="transaction-amount">
                      ₹{formatAmount(transaction.amount)}
                    </td>

                    <td className="transaction-date">
                      {formatDate(transaction.transactionDate)}
                    </td>

                    <td>
                      <span className={`transaction-status ${
                        transaction.status === "SUCCESS"
                          ? "transaction-success"
                          : "transaction-failed"
                      }`}>
                        {transaction.status || "UNKNOWN"}
                      </span>
                    </td>

                  </tr>
                ))}

                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan="6">
                      <div className="transactions-empty">
                        <span>📋</span>
                        <h3>No transactions found</h3>
                        <p>Try changing your search or filter.</p>
                      </div>
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </section>
  );
}

export default Transactions;