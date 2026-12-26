
import { useEffect, useState } from "react";

const API = "http://localhost:8083/api/accounts";

function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [accountType, setAccountType] = useState("SAVINGS");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [amounts, setAmounts] = useState({});

  function showMessage(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  async function getErrorMessage(response) {
    const data = await response.json().catch(() => null);

    if (data?.message) {
      return data.message
        .replace(/^\d{3}\s+[A-Z_]+\s+"/, "")
        .replace(/"$/, "");
    }

    return data?.error || "Operation failed. Please try again.";
  }

  async function loadAccounts() {
    try {
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Unable to load accounts");
      }

      const data = await response.json();
      setAccounts(data);
    } catch (error) {
      showMessage("Cannot connect to Account Service.", "error");
    }
  }

  useEffect(() => {
    loadAccounts();
  }, []);

  async function createAccount(e) {
    e.preventDefault();
    showMessage("");

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customerId: Number(customerId),
          accountType
        })
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      showMessage("Account created successfully!");
      setCustomerId("");
      setAccountType("SAVINGS");

      await loadAccounts();
    } catch (error) {
      showMessage(error.message, "error");
    }
  }

  async function handleTransaction(accountNumber, type) {
    const amount = Number(amounts[accountNumber]);

    if (!amount || amount <= 0) {
      showMessage("Enter a valid amount greater than zero.", "error");
      return;
    }

    try {
      const response = await fetch(
        `${API}/${type}/${accountNumber}?amount=${amount}`,
        { method: "POST" }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      showMessage(
        type === "deposit"
          ? "Deposit successful!"
          : "Withdrawal successful!"
      );

      setAmounts({
        ...amounts,
        [accountNumber]: ""
      });

      await loadAccounts();
    } catch (error) {
      showMessage(error.message, "error");
    }
  }

  return (
    <section className="management-page accounts-page">
      <div className="management-heading">
        <div>
          <h1>🏦 Account Management</h1>
          <p>Create bank accounts and manage account balances.</p>
        </div>
        <div className="management-heading-icon">🏦</div>
      </div>

      <form className="management-form" onSubmit={createAccount}>
        <div className="management-form-heading">
          <h2>Open New Account</h2>
          <p>Enter the customer details to create a bank account.</p>
        </div>

        <div className="management-fields">
          <div className="management-field">
            <label>Customer ID</label>
            <input
              type="number"
              placeholder="Enter existing customer ID"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
              min="1"
            />
          </div>

          <div className="management-field">
            <label>Account Type</label>
            <select
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
            >
              <option value="SAVINGS">Savings Account</option>
              <option value="CURRENT">Current Account</option>
            </select>
          </div>
        </div>

        <div className="management-form-actions">
          <button className="primary-action" type="submit">
            + Create Account
          </button>
        </div>
      </form>

      {message && (
        <div className={`management-message ${messageType}`}>
          {message}
        </div>
      )}

      <div className="management-list-heading">
        <div>
          <h2>All Bank Accounts</h2>
          <p>View and manage registered bank accounts.</p>
        </div>
        <div className="management-count">
          Total Accounts: <strong>{accounts.length}</strong>
        </div>
      </div>

      <div className="management-table-wrapper">
        <table className="management-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Account Number</th>
              <th>Customer ID</th>
              <th>Account Type</th>
              <th>Balance</th>
              <th>Status</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {accounts.map((account) => (
              <tr key={account.id}>
                <td>{account.id}</td>
                <td>{account.accountNumber}</td>
                <td>{account.customerId}</td>
                <td>{account.accountType}</td>
                <td>₹{Number(account.balance).toFixed(2)}</td>
                <td>
                  <span className="status-label">{account.status}</span>
                </td>
                <td>
                  <input
                    className="table-amount-input"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Amount"
                    value={amounts[account.accountNumber] || ""}
                    onChange={(e) =>
                      setAmounts({
                        ...amounts,
                        [account.accountNumber]: e.target.value
                      })
                    }
                  />
                </td>
                <td>
                  <div className="table-actions">
                    <button
                      className="small-action deposit-action"
                      type="button"
                      onClick={() =>
                        handleTransaction(account.accountNumber, "deposit")
                      }
                    >
                      Deposit
                    </button>
                    <button
                      className="small-action withdraw-action"
                      type="button"
                      onClick={() =>
                        handleTransaction(account.accountNumber, "withdraw")
                      }
                    >
                      Withdraw
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {accounts.length === 0 && (
              <tr>
                <td colSpan="8" className="empty-table">
                  No accounts found. Create your first account.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Accounts;
