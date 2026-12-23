
import "./Dashboard.css";
import Customers from "./Customers";
import Accounts from "./Accounts";
import Transactions from "./Transactions";
import FundTransfer from "./FundTransfer";
import Beneficiaries from "./Beneficiaries";

function Dashboard({ onLogout }) {
  const fullName = localStorage.getItem("fullName") || "Customer";
  const email = localStorage.getItem("email") || "";

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <h2>₹ FinTrust Bank</h2>
        <button className="logout-btn" onClick={onLogout}>
          Logout
        </button>
      </header>

      <main className="dashboard-content">
        <h1>Welcome, {fullName}!</h1>
        <p>Welcome to your secure banking dashboard.</p>

        <section className="profile-card">
          <h3>Customer Profile</h3>
          <p><strong>Name:</strong> {fullName}</p>
          <p><strong>Email:</strong> {email}</p>
          <p><strong>Status:</strong> Active</p>
        </section>

        <h2>Banking Services</h2>

        <div className="service-grid">
          <div className="service-card">
            <span>🏦</span>
            <h3>My Accounts</h3>
            <p>View your bank account details.</p>
          </div>

          <div className="service-card">
            <span>💰</span>
            <h3>Deposit</h3>
            <p>Deposit money into your account.</p>
          </div>

          <div className="service-card">
            <span>💸</span>
            <h3>Withdraw</h3>
            <p>Withdraw money from your account.</p>
          </div>

          <div className="service-card">
            <span>🔄</span>
            <h3>Fund Transfer</h3>
            <p>Transfer money between accounts.</p>
          </div>

          <div className="service-card">
            <span>📋</span>
            <h3>Transactions</h3>
            <p>View your transaction history.</p>
          </div>

          <div className="service-card">
            <span>👤</span>
            <h3>My Profile</h3>
            <p>View your customer information.</p>
          </div>
        </div>
<Customers />
<Accounts />
<FundTransfer />
<Beneficiaries />
<Transactions />
        <p className="dashboard-footer">
          FinTrust Bank | Secure Digital Banking
        </p>
      </main>
    </div>
  );
}

export default Dashboard;
