
import { useEffect, useState } from "react";

const API = "http://localhost:8083/api/accounts";

function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [accountType, setAccountType] = useState("SAVINGS");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [amounts, setAmounts] = useState({});

  // Display success and error messages
  function showMessage(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  // Read error message from backend
  async function getErrorMessage(response) {
    const data = await response.json().catch(() => null);

    if (data?.message) {
      return data.message.replace(/^\d{3}\s+[A-Z_]+\s+"/, "").replace(/"$/, "");
    }

    return data?.error || "Operation failed. Please try again.";
  }

  // Load all accounts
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

  // Create account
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

  // Deposit and Withdraw
  async function handleTransaction(accountNumber, type) {
    const amount = Number(amounts[accountNumber]);

    if (!amount || amount <= 0) {
      showMessage("Enter a valid amount greater than zero.", "error");
      return;
    }

    try {
      const response = await fetch(
        `${API}/${type}/${accountNumber}?amount=${amount}`,
        {
          method: "POST"
        }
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
    <div style={{ padding: "25px" }}>

      <h1>Account Management</h1>

      <p>Create bank accounts and manage account balances.</p>

      {/* Create Account Form */}

      <form
        onSubmit={createAccount}
        style={{
          background: "#ffffff",
          padding: "25px",
          marginTop: "20px",
          marginBottom: "25px",
          borderRadius: "12px"
        }}
      >

        <h2>Open New Account</h2>

        <p>Customer ID</p>

        <input
          type="number"
          placeholder="Enter existing customer ID"
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          required
          min="1"
        />

        <p>Account Type</p>

        <select
          value={accountType}
          onChange={(e) => setAccountType(e.target.value)}
        >
          <option value="SAVINGS">Savings Account</option>
          <option value="CURRENT">Current Account</option>
        </select>

        <br /><br />

        <button type="submit">
          Create Account
        </button>

      </form>

      {/* Success and Error Message */}

      {message && (
        <p
          style={{
            marginBottom: "20px",
            padding: "12px",
            borderRadius: "8px",
            background: messageType === "error" ? "#ffe5e5" : "#e5f8eb",
            color: messageType === "error" ? "#c62828" : "#207a3c"
          }}
        >
          {message}
        </p>
      )}

      {/* Account List */}

      <h2>All Bank Accounts</h2>

      <p>Total Accounts: {accounts.length}</p>

      <div style={{ overflowX: "auto" }}>

        <table
          border="1"
          cellPadding="10"
          style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "#ffffff"
          }}
        >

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

                <td>
                  ₹{Number(account.balance).toFixed(2)}
                </td>

                <td>{account.status}</td>

                <td>
                  <input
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

                  <button
                    type="button"
                    onClick={() =>
                      handleTransaction(account.accountNumber, "deposit")
                    }
                  >
                    Deposit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleTransaction(account.accountNumber, "withdraw")
                    }
                    style={{ marginLeft: "8px" }}
                  >
                    Withdraw
                  </button>

                </td>

              </tr>

            ))}

            {accounts.length === 0 && (
              <tr>
                <td colSpan="8" style={{ textAlign: "center" }}>
                  No accounts found. Create your first account.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default Accounts;
