
import { useEffect, useState } from "react";

const API = "http://localhost:8087/api/beneficiaries";

function Beneficiaries() {
  const [customerId, setCustomerId] = useState("1");
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    beneficiaryName: "",
    accountNumber: "",
    bankName: "",
    ifscCode: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadBeneficiaries = async () => {
    if (!customerId || Number(customerId) <= 0) {
      setError("Enter a valid customer ID.");
      return;
    }

    try {
      setError("");
      const response = await fetch(
        `${API}/customer/${customerId}`
      );

      if (!response.ok) {
        throw new Error("Unable to load beneficiaries.");
      }

      const data = await response.json();
      setBeneficiaries(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadBeneficiaries();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const resetForm = () => {
    setForm({
      beneficiaryName: "",
      accountNumber: "",
      bankName: "",
      ifscCode: ""
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!customerId || Number(customerId) <= 0) {
      setError("Enter a valid customer ID.");
      return;
    }

    const requestData = {
      customerId: Number(customerId),
      beneficiaryName: form.beneficiaryName.trim(),
      accountNumber: form.accountNumber.trim(),
      bankName: form.bankName.trim(),
      ifscCode: form.ifscCode.trim().toUpperCase()
    };

    setLoading(true);

    try {
      const url = editingId
        ? `${API}/${editingId}`
        : API;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(requestData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Operation failed."
        );
      }

      setMessage(
        editingId
          ? "Beneficiary updated successfully!"
          : "Beneficiary added successfully!"
      );

      resetForm();
      await loadBeneficiaries();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (beneficiary) => {
    setEditingId(beneficiary.id);

    setForm({
      beneficiaryName: beneficiary.beneficiaryName,
      accountNumber: beneficiary.accountNumber,
      bankName: beneficiary.bankName,
      ifscCode: beneficiary.ifscCode
    });

    setMessage("");
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this beneficiary?")) {
      return;
    }

    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Unable to delete beneficiary.");
      }

      setMessage("Beneficiary deleted successfully!");

      if (editingId === id) {
        resetForm();
      }

      await loadBeneficiaries();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="beneficiary-section">
      <h2>👥 Beneficiary Management</h2>
      <p>Save and manage beneficiary bank account details.</p>

      <div className="beneficiary-customer">
        <label>Customer ID</label>
        <input
          type="number"
          min="1"
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
        />

        <button type="button" onClick={loadBeneficiaries}>
          Load Beneficiaries
        </button>
      </div>

      <form className="beneficiary-form" onSubmit={handleSubmit}>
        <h3>{editingId ? "Update Beneficiary" : "Add New Beneficiary"}</h3>

        <label>Beneficiary Name</label>
        <input
          name="beneficiaryName"
          value={form.beneficiaryName}
          onChange={handleChange}
          placeholder="Enter beneficiary name"
          required
        />

        <label>Account Number</label>
        <input
          name="accountNumber"
          value={form.accountNumber}
          onChange={handleChange}
          placeholder="Enter account number"
          required
        />

        <label>Bank Name</label>
        <input
          name="bankName"
          value={form.bankName}
          onChange={handleChange}
          placeholder="Enter bank name"
          required
        />

        <label>IFSC Code</label>
        <input
          name="ifscCode"
          value={form.ifscCode}
          onChange={handleChange}
          placeholder="Example: SBIN0001234"
          maxLength="11"
          required
        />

        <button type="submit" disabled={loading}>
          {loading
            ? "Please wait..."
            : editingId
              ? "Update Beneficiary"
              : "Add Beneficiary"}
        </button>

        {editingId && (
          <button type="button" className="cancel-beneficiary"
            onClick={resetForm}>
            Cancel Edit
          </button>
        )}
      </form>

      {message && <p className="beneficiary-success">{message}</p>}
      {error && <p className="beneficiary-error">{error}</p>}

      <h3>Saved Beneficiaries</h3>

      <div className="beneficiary-table-wrapper">
        <table className="beneficiary-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Account Number</th>
              <th>Bank</th>
              <th>IFSC</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {beneficiaries.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.beneficiaryName}</td>
                <td>{item.accountNumber}</td>
                <td>{item.bankName}</td>
                <td>{item.ifscCode}</td>
                <td>
                  <button onClick={() => handleEdit(item)}>
                    Edit
                  </button>
                  <button
                    className="delete-beneficiary"
                    onClick={() => handleDelete(item.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {beneficiaries.length === 0 && (
              <tr>
                <td colSpan="6">No beneficiaries found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Beneficiaries;
