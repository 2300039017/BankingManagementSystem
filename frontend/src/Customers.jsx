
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

  // Reference to Customer form
  const formRef = useRef(null);

  // Load all customers
  async function loadCustomers() {
    try {
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Unable to load customers");
      }

      const data = await response.json();
      setCustomers(data);

    } catch (error) {
      setMessage("Cannot connect to Customer Service.");
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  // Clear form
  function clearForm() {
    setFullName("");
    setEmail("");
    setPhone("");
    setAddress("");
    setEditingId(null);
  }

  // Add or Update customer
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
        editingId !== null
          ? `${API}/${editingId}`
          : API,
        {
          method: editingId !== null ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(customer)
        }
      );

      if (response.ok) {
        setMessage(
          editingId !== null
            ? "Customer updated successfully!"
            : "Customer added successfully!"
        );

        clearForm();
        await loadCustomers();

      } else {
        const error = await response.text();
        setMessage(error || "Operation failed.");
      }

    } catch (error) {
      setMessage("Cannot connect to Customer Service.");
    }
  }

  // Edit customer
  function handleEdit(customer) {
    setEditingId(customer.id);
    setFullName(customer.fullName);
    setEmail(customer.email);
    setPhone(customer.phone || "");
    setAddress(customer.address || "");
    setMessage("");

    // Scroll directly to Customer form
    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }

  // Delete customer
  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (response.ok) {
        setMessage("Customer deleted successfully!");

        if (editingId === id) {
          clearForm();
        }

        await loadCustomers();

      } else {
        setMessage("Unable to delete customer.");
      }

    } catch (error) {
      setMessage("Cannot connect to Customer Service.");
    }
  }

  return (
    <div style={{ padding: "25px" }}>

      <h1>Customer Management</h1>

      <p>Add, edit, update and delete customer profiles.</p>

      {/* Customer Form */}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        style={{
          background: "#ffffff",
          padding: "25px",
          marginTop: "25px",
          marginBottom: "30px",
          borderRadius: "12px"
        }}
      >

        <h2>
          {editingId !== null
            ? "Update Customer"
            : "Add New Customer"}
        </h2>

        <p>Full Name</p>

        <input
          type="text"
          placeholder="Enter full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <p>Email</p>

        <input
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={editingId !== null}
        />

        <p>Phone</p>

        <input
          type="tel"
          placeholder="Enter phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <p>Address</p>

        <input
          type="text"
          placeholder="Enter address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        <br /><br />

        <button type="submit">
          {editingId !== null
            ? "Update Customer"
            : "Add Customer"}
        </button>

        {editingId !== null && (
          <button
            type="button"
            onClick={clearForm}
            style={{ marginLeft: "10px" }}
          >
            Cancel
          </button>
        )}

      </form>

      {/* Success or Error Message */}

      {message && (
        <p style={{ marginBottom: "20px" }}>
          {message}
        </p>
      )}

      {/* Customer List */}

      <h2>Customer List</h2>

      <p>Total Customers: {customers.length}</p>

      <div style={{ overflowX: "auto" }}>

        <table
          border="1"
          cellPadding="10"
          style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "#ffffff",
            marginTop: "15px"
          }}
        >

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
                  <button
                    type="button"
                    onClick={() => handleEdit(customer)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(customer.id)}
                    style={{ marginLeft: "8px" }}
                  >
                    Delete
                  </button>
                </td>

              </tr>

            ))}

            {customers.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: "center" }}>
                  No customers found.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default Customers;

