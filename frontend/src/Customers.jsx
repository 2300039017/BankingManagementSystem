
import { useEffect, useState, useRef } from "react";

const API = "http://localhost:8082/api/customers";

function Customers() {
  const [customers, setCustomers] = useState([]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const formRef = useRef(null);

  async function loadCustomers() {
    try {
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Unable to load customers");
      }

      const data = await response.json();
      setCustomers(data);
    } catch (error) {
      setMessageType("error");
      setMessage("Cannot connect to Customer Service.");
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  function clearForm() {
    setFullName("");
    setEmail("");
    setPhone("");
    setAddress("");
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    const customer = {
      fullName,
      email,
      phone,
      address
    };

    try {
      const response = await fetch(
        editingId !== null ? `${API}/${editingId}` : API,
        {
          method: editingId !== null ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(customer)
        }
      );

      if (response.ok) {
        setMessageType("success");
        setMessage(
          editingId !== null
            ? "Customer updated successfully!"
            : "Customer added successfully!"
        );

        clearForm();
        await loadCustomers();
      } else {
        const error = await response.text();
        setMessageType("error");
        setMessage(error || "Operation failed.");
      }
    } catch (error) {
      setMessageType("error");
      setMessage("Cannot connect to Customer Service.");
    }
  }

  function handleEdit(customer) {
    setEditingId(customer.id);
    setFullName(customer.fullName);
    setEmail(customer.email);
    setPhone(customer.phone || "");
    setAddress(customer.address || "");
    setMessage("");

    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }

  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (response.ok) {
        setMessageType("success");
        setMessage("Customer deleted successfully!");

        if (editingId === id) {
          clearForm();
        }

        await loadCustomers();
      } else {
        setMessageType("error");
        setMessage("Unable to delete customer.");
      }
    } catch (error) {
      setMessageType("error");
      setMessage("Cannot connect to Customer Service.");
    }
  }

  return (
    <section className="management-page customers-page">

      {/* PAGE HEADING */}
      <div className="management-heading">
        <div>
          <h1>👥 Customer Management</h1>
          <p>Add, edit, update and manage customer profiles.</p>
        </div>

        <div className="management-heading-icon">
          👤
        </div>
      </div>

      {/* CUSTOMER FORM */}
      <form
        ref={formRef}
        className="management-form"
        onSubmit={handleSubmit}
      >
        <div className="management-form-heading">
          <h2>
            {editingId !== null
              ? "Update Customer"
              : "Add New Customer"}
          </h2>

          <p>
            Enter the customer's personal and contact information.
          </p>
        </div>

        <div className="management-fields">

          <div className="management-field">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="management-field">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={editingId !== null}
            />
          </div>

          <div className="management-field">
            <label>Phone Number</label>
            <input
              type="tel"
              placeholder="Enter phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="management-field">
            <label>Address</label>
            <input
              type="text"
              placeholder="Enter address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

        </div>

        <div className="management-form-actions">
          <button
            type="submit"
            className="primary-action"
          >
            {editingId !== null
              ? "Update Customer"
              : "+ Add Customer"}
          </button>

          {editingId !== null && (
            <button
              type="button"
              className="secondary-action"
              onClick={clearForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* SUCCESS AND ERROR MESSAGE */}
      {message && (
        <div className={`management-message ${messageType}`}>
          {message}
        </div>
      )}

      {/* CUSTOMER LIST HEADING */}
      <div className="management-list-heading">
        <div>
          <h2>Customer List</h2>
          <p>View and manage registered customer profiles.</p>
        </div>

        <div className="management-count">
          Total Customers: <strong>{customers.length}</strong>
        </div>
      </div>

      {/* CUSTOMER TABLE */}
      <div className="management-table-wrapper">
        <table className="management-table">

          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.id}</td>
                <td>{customer.fullName}</td>
                <td>{customer.email}</td>
                <td>{customer.phone}</td>
                <td>{customer.address}</td>

                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="small-action edit-action"
                      onClick={() => handleEdit(customer)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="small-action delete-action"
                      onClick={() => handleDelete(customer.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {customers.length === 0 && (
              <tr>
                <td colSpan="6" className="empty-table">
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </section>
  );
}

export default Customers;
