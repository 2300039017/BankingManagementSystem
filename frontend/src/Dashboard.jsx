
import { useState } from "react";
import "./Dashboard.css";

import Customers from "./Customers";
import Accounts from "./Accounts";
import Transactions from "./Transactions";
import FundTransfer from "./FundTransfer";
import Beneficiaries from "./Beneficiaries";
import Notifications from "./Notifications";

function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Home");

  const fullName = localStorage.getItem("fullName") || "Customer";
  const email = localStorage.getItem("email") || "";

  const menuItems = [
    { name: "Home", icon: "🏠" },
    { name: "Customers", icon: "👥" },
    { name: "Accounts", icon: "🏦" },
    { name: "Fund Transfer", icon: "💸" },
    { name: "Beneficiaries", icon: "👤" },
    { name: "Transactions", icon: "📋" },
    { name: "Notifications", icon: "🔔" }
  ];

  function renderPage() {
    switch (activePage) {
      case "Customers":
        return <Customers />;

      case "Accounts":
        return <Accounts />;

      case "Fund Transfer":
        return <FundTransfer />;

      case "Beneficiaries":
        return <Beneficiaries />;

      case "Transactions":
        return <Transactions />;

      case "Notifications":
        return <Notifications />;

      default:
        return (
          <div className="ft-home">
            <div className="ft-welcome">
              <div>
                <h1>Welcome, {fullName}!</h1>
                <p>Manage your banking activities from one place.</p>
              </div>
              <div className="ft-welcome-icon">🏦</div>
            </div>

            <div className="ft-profile-card">
              <div className="ft-profile-icon">👤</div>
              <div>
                <h3>Customer Profile</h3>
                <p><strong>Name:</strong> {fullName}</p>
                <p><strong>Email:</strong> {email || "Not available"}</p>
                <p><strong>Status:</strong> Active</p>
              </div>
            </div>

            <h2 className="ft-section-heading">Banking Services</h2>

            <div className="ft-service-grid">
              <button
                className="ft-service-card"
                onClick={() => setActivePage("Accounts")}
              >
                <span>🏦</span>
                <h3>My Accounts</h3>
                <p>View accounts, deposit and withdraw money.</p>
              </button>

              <button
                className="ft-service-card"
                onClick={() => setActivePage("Fund Transfer")}
              >
                <span>💸</span>
                <h3>Fund Transfer</h3>
                <p>Transfer money between bank accounts.</p>
              </button>

              <button
                className="ft-service-card"
                onClick={() => setActivePage("Transactions")}
              >
                <span>📋</span>
                <h3>Transactions</h3>
                <p>View your transaction history.</p>
              </button>

              <button
                className="ft-service-card"
                onClick={() => setActivePage("Beneficiaries")}
              >
                <span>👤</span>
                <h3>Beneficiaries</h3>
                <p>Manage your saved beneficiaries.</p>
              </button>

              <button
                className="ft-service-card"
                onClick={() => setActivePage("Customers")}
              >
                <span>👥</span>
                <h3>Customers</h3>
                <p>Manage customer information.</p>
              </button>

              <button
                className="ft-service-card"
                onClick={() => setActivePage("Notifications")}
              >
                <span>🔔</span>
                <h3>Notifications</h3>
                <p>View your banking notifications.</p>
              </button>
            </div>

            <div className="ft-info-card">
              <h3>Welcome to FinTrust Bank</h3>
              <p>
                Your digital banking application provides account
                management, fund transfers, transaction history
                and customer services in one place.
              </p>
            </div>
          </div>
        );
    }
  }

  return (
    <div className="ft-dashboard">

      <aside className="ft-sidebar">
        <div className="ft-brand">
          <div className="ft-brand-icon">₹</div>
          <div>
            <h2>FinTrust</h2>
            <span>Digital Banking</span>
          </div>
        </div>

        <div className="ft-menu-title">MAIN MENU</div>

        <nav className="ft-navigation">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={
                activePage === item.name
                  ? "ft-nav-item active"
                  : "ft-nav-item"
              }
              onClick={() => setActivePage(item.name)}
            >
              <span className="ft-nav-icon">{item.icon}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </nav>

        <div className="ft-sidebar-bottom">
          <div className="ft-sidebar-user">
            <div className="ft-user-avatar">
              {fullName.charAt(0).toUpperCase()}
            </div>
            <div className="ft-user-details">
              <strong>{fullName}</strong>
              <span>Customer</span>
            </div>
          </div>

          <button className="ft-logout-btn" onClick={onLogout}>
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      <main className="ft-main">
        <header className="ft-topbar">
          <div>
            <h2>{activePage}</h2>
            <p>FinTrust Bank / {activePage}</p>
          </div>

          <div className="ft-topbar-user">
            <div className="ft-topbar-avatar">
              {fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{fullName}</strong>
              <span>Customer Account</span>
            </div>
          </div>
        </header>

        <section className="ft-page-content">
          {renderPage()}
        </section>

        <footer className="ft-footer">
          © 2026 FinTrust Bank | Secure Digital Banking
        </footer>
      </main>

    </div>
  );
}

export default Dashboard;
