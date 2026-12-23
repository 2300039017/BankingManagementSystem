
import { useEffect, useState } from "react";

const ACCOUNT_API = "http://localhost:8083/api/accounts";
const TRANSFER_API = "http://localhost:8085/api/transfers";
const BENEFICIARY_API = "http://localhost:8087/api/beneficiaries";

function FundTransfer() {
  const [accounts, setAccounts] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);

  const [senderAccountNumber, setSenderAccountNumber] = useState("");
  const [receiverAccountNumber, setReceiverAccountNumber] = useState("");
  const [selectedBeneficiary, setSelectedBeneficiary] = useState("");

  const [amount, setAmount] = useState("");
  const [transfers, setTransfers] = useState([]);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Load bank accounts
  const loadAccounts = async () => {
    try {
      const response = await fetch(ACCOUNT_API);

      if (!response.ok) {
        throw new Error("Unable to load accounts");
      }

      const data = await response.json();
      setAccounts(data);
    } catch (err) {
      setError(err.message);
    }
  };

  // Load transfer history
  const loadTransfers = async () => {
    try {
      const response = await fetch(TRANSFER_API);

      if (!response.ok) {
        throw new Error("Unable to load transfer history");
      }

      const data = await response.json();
      setTransfers(data);
    } catch (err) {
      setError(err.message);
    }
  };

  // Load saved beneficiaries for customer ID 1
  const loadBeneficiaries = async () => {
    try {
      const response = await fetch(
        `${BENEFICIARY_API}/customer/1`
      );

      if (!response.ok) {
        throw new Error("Unable to load beneficiaries");
      }

      const data = await response.json();
      setBeneficiaries(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAccounts();
    loadTransfers();
    loadBeneficiaries();
  }, []);

  // Select beneficiary
  const handleBeneficiaryChange = (e) => {
    const beneficiaryId = e.target.value;

    setSelectedBeneficiary(beneficiaryId);

    const selected = beneficiaries.find(
      (item) => String(item.id) === beneficiaryId
    );

    setReceiverAccountNumber(
      selected ? selected.accountNumber : ""
    );
  };

  // Transfer money
  const handleTransfer = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!senderAccountNumber || !receiverAccountNumber || !amount) {
      setError("Please fill in all fields.");
      return;
    }

    if (senderAccountNumber === receiverAccountNumber) {
      setError("Sender and receiver accounts must be different.");
      return;
    }

    if (Number(amount) <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(TRANSFER_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          senderAccountNumber,
          receiverAccountNumber,
          amount: Number(amount)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Transfer failed.");
      }

      setMessage(
        data.message || "Money transferred successfully!"
      );

      setAmount("");
      setReceiverAccountNumber("");
      setSelectedBeneficiary("");

      await loadAccounts();
      await loadTransfers();

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="fund-transfer-section">

      <h2>💸 Fund Transfer</h2>

      <p>Transfer money between bank accounts.</p>

      <form onSubmit={handleTransfer} className="transfer-form">

        <label>Sender Account</label>

        <select
          value={senderAccountNumber}
          onChange={(e) =>
            setSenderAccountNumber(e.target.value)
          }
          required
        >
          <option value="">Select sender account</option>

          {accounts.map((account) => (
            <option
              key={account.id}
              value={account.accountNumber}
            >
              {account.accountNumber} - {account.accountType} - ₹{account.balance}
            </option>
          ))}
        </select>

        <label>Select Saved Beneficiary</label>

        <select
          value={selectedBeneficiary}
          onChange={handleBeneficiaryChange}
          required
        >
          <option value="">Select beneficiary</option>

          {beneficiaries.map((item) => (
            <option key={item.id} value={item.id}>
              {item.beneficiaryName} - {item.accountNumber}
            </option>
          ))}
        </select>

        {beneficiaries.length === 0 && (
          <p>No saved beneficiaries found. Add a beneficiary first.</p>
        )}

        <label>Receiver Account Number</label>

        <input
          type="text"
          value={receiverAccountNumber}
          readOnly
          placeholder="Select a beneficiary above"
          required
        />

        <label>Transfer Amount (₹)</label>

        <input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Processing..." : "Transfer Money"}
        </button>

      </form>

      {message && (
        <p className="transfer-success">{message}</p>
      )}

      {error && (
        <p className="transfer-error">{error}</p>
      )}

      <h3>Transfer History</h3>

      <div className="transfer-table-wrapper">

        <table className="transfer-table">

          <thead>
            <tr>
              <th>ID</th>
              <th>Sender</th>
              <th>Receiver</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>

            {transfers.map((transfer) => (
              <tr key={transfer.id}>
                <td>{transfer.id}</td>
                <td>{transfer.senderAccountNumber}</td>
                <td>{transfer.receiverAccountNumber}</td>
                <td>₹{transfer.amount}</td>
                <td>{transfer.status}</td>
              </tr>
            ))}

            {transfers.length === 0 && (
              <tr>
                <td colSpan="5">
                  No transfers available.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </section>
  );
}

export default FundTransfer;
