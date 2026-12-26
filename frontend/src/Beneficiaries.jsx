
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

      const response = await fetch(`${API}/customer/${customerId}`);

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
      const url = editingId ? `${API}/${editingId}` : API;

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
    <section className="management-page beneficiaries-page">
      <div className="management-heading">
        <div>
          <h1>👤 Beneficiary Management</h1>
          <p>Save and manage beneficiary bank account details.</p>
        </div>
        <div className="management-heading-icon">👥</div>
      </div>

      <div className="customer-selector">
        <div className="management-field">
          <label>Customer ID</label>
          <input
            type="number"
            min="1"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            placeholder="Enter customer ID"
          />
        </div>

        <button
          type="button"
          className="primary-action"
          onClick={loadBeneficiaries}
        >
          Load Beneficiaries
        </button>
      </div>

      <form className="management-form" onSubmit={handleSubmit}>
        <div className="management-form-heading">
          <h2>{editingId ? "Update Beneficiary" : "Add New Beneficiary"}</h2>
          <p>Enter the beneficiary's bank account information.</p>
        </div>

        <div className="management-fields">
          <div className="management-field">
            <label>Beneficiary Name</label>
            <input
              name="beneficiaryName"
              value={form.beneficiaryName}
              onChange={handleChange}
              placeholder="Enter beneficiary name"
              required
            />
          </div>

          <div className="management-field">
            <label>Account Number</label>
            <input
              name="accountNumber"
              value={form.accountNumber}
              onChange={handleChange}
              placeholder="Enter account number"
              required
            />
          </div>

          <div className="management-field">
            <label>Bank Name</label>
            <input
              name="bankName"
              value={form.bankName}
              onChange={handleChange}
              placeholder="Enter bank name"
              required
            />
          </div>

          <div className="management-field">
            <label>IFSC Code</label>
            <input
              name="ifscCode"
              value={form.ifscCode}
              onChange={handleChange}
              placeholder="Example: SBIN0001234"
              maxLength="11"
              required
            />
          </div>
        </div>

        <div className="management-form-actions">
          <button
            type="submit"
            className="primary-action"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : editingId
                ? "Update Beneficiary"
                : "+ Add Beneficiary"}
          </button>

          {editingId && (
            <button
              type="button"
              className="secondary-action"
              onClick={resetForm}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {message && (
        <div className="management-message success">{message}</div>
      )}

      {error && (
        <div className="management-message error">{error}</div>
      )}

      <div className="management-list-heading">
        <div>
          <h2>Saved Beneficiaries</h2>
          <p>Beneficiary accounts registered under this customer.</p>
        </div>

        <div className="management-count">
          Total: <strong>{beneficiaries.length}</strong>
        </div>
      </div>

      <div className="management-table-wrapper">
        <table className="management-table">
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
                  <div className="table-actions">
                    <button
                      className="small-action edit-action"
                      type="button"
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      className="small-action delete-action"
                      type="button"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {beneficiaries.length === 0 && (
              <tr>
                <td colSpan="6" className="empty-table">
                  No beneficiaries found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Beneficiaries;
