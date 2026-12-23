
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
      setTransactions(data);
    } catch (error) {
      setMessage("Cannot connect to Transaction Service.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch = transaction.accountNumber
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "ALL" ||
      transaction.transactionType === filter;

    return matchesSearch && matchesFilter;
  });

  const totalDeposits = transactions
    .filter((t) => t.transactionType === "DEPOSIT")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalWithdrawals = transactions
    .filter((t) => t.transactionType === "WITHDRAWAL")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  return (
    <div style={{ padding: "25px" }}>
      <h1>Transaction History</h1>
      <p>View and manage your banking transactions.</p>

      <div style={{
        display: "flex",
        gap: "20px",
        flexWrap: "wrap",
        margin: "25px 0"
      }}>
        <div style={cardStyle}>
          <h3>Total Transactions</h3>
          <h2>{transactions.length}</h2>
        </div>

        <div style={cardStyle}>
          <h3>Total Deposits</h3>
          <h2 style={{ color: "green" }}>
            ₹{totalDeposits.toFixed(2)}
          </h2>
        </div>

        <div style={cardStyle}>
          <h3>Total Withdrawals</h3>
          <h2 style={{ color: "red" }}>
            ₹{totalWithdrawals.toFixed(2)}
          </h2>
        </div>
      </div>

      <div style={{
        display: "flex",
        gap: "12px",
        flexWrap: "wrap",
        marginBottom: "20px"
      }}>
        <input
          type="text"
          placeholder="Search account number"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={inputStyle}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={inputStyle}
        >
          <option value="ALL">All Transactions</option>
          <option value="DEPOSIT">Deposits</option>
          <option value="WITHDRAWAL">Withdrawals</option>
        </select>

        <button onClick={loadTransactions} style={buttonStyle}>
          Refresh
        </button>
      </div>

      {message && (
        <p style={{ color: "red" }}>{message}</p>
      )}

      {loading ? (
        <p>Loading transactions...</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "white"
          }}>
            <thead>
              <tr style={{ background: "#eaf1ff" }}>
                <th style={cellStyle}>ID</th>
                <th style={cellStyle}>Account Number</th>
                <th style={cellStyle}>Type</th>
                <th style={cellStyle}>Amount</th>
                <th style={cellStyle}>Date & Time</th>
                <th style={cellStyle}>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td style={cellStyle}>{transaction.id}</td>
                  <td style={cellStyle}>
                    {transaction.accountNumber}
                  </td>
                  <td style={cellStyle}>
                    {transaction.transactionType}
                  </td>
                  <td style={cellStyle}>
                    ₹{Number(transaction.amount).toFixed(2)}
                  </td>
                  <td style={cellStyle}>
                    {new Date(transaction.transactionDate)
                      .toLocaleString()}
                  </td>
                  <td style={cellStyle}>
                    <span style={{
                      color: transaction.status === "SUCCESS"
                        ? "green" : "red",
                      fontWeight: "bold"
                    }}>
                      {transaction.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="6" style={{
                    ...cellStyle,
                    textAlign: "center"
                  }}>
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const cardStyle = {
  background: "#edf4ff",
  padding: "20px",
  borderRadius: "12px",
  minWidth: "180px",
  flex: "1"
};

const inputStyle = {
  padding: "12px",
  border: "1px solid #ccc",
  borderRadius: "8px"
};

const buttonStyle = {
  padding: "12px 22px",
  background: "#2563eb",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer"
};

const cellStyle = {
  padding: "13px",
  border: "1px solid #ddd",
  textAlign: "left"
};

export default Transactions;
