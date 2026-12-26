
import { useEffect, useState } from "react";
import "./AdminDashboard.css";

const CUSTOMER_API = "http://localhost:8082/api/customers";
const ACCOUNT_API = "http://localhost:8083/api/accounts";
const TRANSACTION_API = "http://localhost:8084/api/transactions";
const TRANSFER_API = "http://localhost:8085/api/transfers";
const BENEFICIARY_API =
  "http://localhost:8087/api/beneficiaries";
function AdminDashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Overview");

  const [customers, setCustomers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [customerSearch, setCustomerSearch] = useState("");
  const [accountSearch, setAccountSearch] = useState("");
  const [transactionSearch, setTransactionSearch] = useState("");
  const [transferSearch, setTransferSearch] = useState("");
  const [beneficiarySearch, setBeneficiarySearch] = useState("");

  const menuItems = [
    { name: "Overview", icon: "📊" },
    { name: "Customers", icon: "👥" },
    { name: "Accounts", icon: "🏦" },
    { name: "Transactions", icon: "📋" },
    { name: "Fund Transfers", icon: "💸" },
    { name: "Beneficiaries", icon: "👤" }
  ];

  useEffect(() => {
    async function loadAdminData() {
      setLoading(true);
      setError("");

      const endpoints = [
        CUSTOMER_API,
        ACCOUNT_API,
        TRANSACTION_API,
        TRANSFER_API,
        BENEFICIARY_API
      ];

      try {
        const results = await Promise.all(
          endpoints.map(async (url) => {
            const response = await fetch(url);

            if (!response.ok) {
              throw new Error("Unable to load banking data.");
            }

            return response.json();
          })
        );

        setCustomers(Array.isArray(results[0]) ? results[0] : []);
        setAccounts(Array.isArray(results[1]) ? results[1] : []);
        setTransactions(Array.isArray(results[2]) ? results[2] : []);
        setTransfers(Array.isArray(results[3]) ? results[3] : []);
        setBeneficiaries(
          Array.isArray(results[4]) ? results[4] : []
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadAdminData();
  }, []);

  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance || 0),
    0
  );

  const depositCount = transactions.filter(
    (t) => t.transactionType === "DEPOSIT"
  ).length;

  const withdrawalCount = transactions.filter(
    (t) => t.transactionType === "WITHDRAWAL"
  ).length;

  const recentTransactions = [...transactions]
    .sort(
      (a, b) =>
        new Date(b.transactionDate || 0) -
        new Date(a.transactionDate || 0)
    )
    .slice(0, 5);

  const filteredCustomers = customers.filter((customer) => {
    const search = customerSearch.toLowerCase();

    return (
      String(customer.fullName || "").toLowerCase().includes(search) ||
      String(customer.email || "").toLowerCase().includes(search) ||
      String(customer.phone || "").toLowerCase().includes(search)
    );
  });

  const filteredAccounts = accounts.filter((account) =>
    String(account.accountNumber || "")
      .toLowerCase()
      .includes(accountSearch.toLowerCase())
  );

  const filteredTransactions = transactions.filter((transaction) => {
    const search = transactionSearch.toLowerCase();

    return (
      String(transaction.id || "").toLowerCase().includes(search) ||
      String(transaction.accountNumber || "").toLowerCase().includes(search) ||
      String(transaction.transactionType || "").toLowerCase().includes(search) ||
      String(transaction.status || "").toLowerCase().includes(search)
    );
  });

  const filteredTransfers = transfers.filter((transfer) => {
    const search = transferSearch.toLowerCase();

    return (
      String(transfer.id || "").toLowerCase().includes(search) ||
      String(transfer.senderAccountNumber || "").toLowerCase().includes(search) ||
      String(transfer.receiverAccountNumber || "").toLowerCase().includes(search) ||
      String(transfer.status || "").toLowerCase().includes(search)
    );
  });

  const filteredBeneficiaries = beneficiaries.filter((beneficiary) => {
    const search = beneficiarySearch.toLowerCase();

    return (
      String(beneficiary.beneficiaryName || "").toLowerCase().includes(search) ||
      String(beneficiary.accountNumber || "").toLowerCase().includes(search) ||
      String(beneficiary.bankName || "").toLowerCase().includes(search) ||
      String(beneficiary.ifscCode || "").toLowerCase().includes(search)
    );
  });

  function renderOverview() {
    return (
      <>
        <div className="admin-welcome">
          <h2>Welcome, Administrator!</h2>
          <p>Monitor and manage FinTrust banking operations.</p>
        </div>

        {loading ? (
          <p>Loading banking statistics...</p>
        ) : error ? (
          <p className="admin-error">{error}</p>
        ) : (
          <>
            <div className="admin-stats">
              <div className="admin-stat-card">
                <span>👥</span>
                <h3>Total Customers</h3>
                <p>{customers.length}</p>
              </div>

              <div className="admin-stat-card">
                <span>🏦</span>
                <h3>Total Accounts</h3>
                <p>{accounts.length}</p>
              </div>

              <div className="admin-stat-card">
                <span>📋</span>
                <h3>Total Transactions</h3>
                <p>{transactions.length}</p>
              </div>

              <div className="admin-stat-card">
                <span>💸</span>
                <h3>Fund Transfers</h3>
                <p>{transfers.length}</p>
              </div>

              <div className="admin-stat-card">
                <span>👤</span>
                <h3>Total Beneficiaries</h3>
                <p>{beneficiaries.length}</p>
              </div>

              <div className="admin-stat-card">
                <span>💰</span>
                <h3>Total Account Balance</h3>
                <p>
                  ₹{totalBalance.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </p>
              </div>

              <div className="admin-stat-card">
                <span>📈</span>
                <h3>Deposits / Withdrawals</h3>
                <p>{depositCount} / {withdrawalCount}</p>
              </div>
            </div>

            <div className="admin-info">
              <h3>Recent Transactions</h3>

              {recentTransactions.length === 0 ? (
                <p>No transactions available.</p>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Account Number</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentTransactions.map((transaction) => (
                        <tr key={transaction.id}>
                          <td>{transaction.id}</td>
                          <td>{transaction.accountNumber}</td>
                          <td>{transaction.transactionType}</td>
                          <td>
                            ₹{Number(transaction.amount || 0).toLocaleString("en-IN")}
                          </td>
                          <td>{transaction.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </>
    );
  }

  function renderCustomers() {
    return (
      <div className="admin-info">
        <h2>Customer Management</h2>
        <p>View and search registered customer profiles.</p>

        <div className="admin-customer-toolbar">
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
          />

          <span>Total Customers: {customers.length}</span>
        </div>

        {loading ? (
          <p>Loading customers...</p>
        ) : error ? (
          <p className="admin-error">{error}</p>
        ) : filteredCustomers.length === 0 ? (
          <p>No customers found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Created At</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>{customer.id}</td>
                    <td>{customer.fullName}</td>
                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    <td>{customer.address}</td>
                    <td>
                      {customer.createdAt
                        ? new Date(customer.createdAt).toLocaleDateString("en-IN")
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  function renderAccounts() {
    return (
      <div className="admin-info">
        <h2>Account Management</h2>
        <p>View all bank accounts and their balances.</p>

        <div className="admin-customer-toolbar">
          <input
            type="text"
            placeholder="Search by account number..."
            value={accountSearch}
            onChange={(e) => setAccountSearch(e.target.value)}
          />

          <span>Total Accounts: {accounts.length}</span>
        </div>

        {loading ? (
          <p>Loading accounts...</p>
        ) : error ? (
          <p className="admin-error">{error}</p>
        ) : filteredAccounts.length === 0 ? (
          <p>No accounts found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Account Number</th>
                  <th>Account Type</th>
                  <th>Customer ID</th>
                  <th>Balance</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredAccounts.map((account) => (
                  <tr key={account.id}>
                    <td>{account.id}</td>
                    <td>{account.accountNumber}</td>
                    <td>{account.accountType}</td>
                    <td>{account.customerId}</td>
                    <td>
                      ₹{Number(account.balance || 0).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </td>
                    <td>{account.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  function renderTransactions() {
    return (
      <div className="admin-info">
        <h2>Transaction Management</h2>
        <p>View and search all banking transactions.</p>

        <div className="admin-customer-toolbar">
          <input
            type="text"
            placeholder="Search by ID, account number, type or status..."
            value={transactionSearch}
            onChange={(e) => setTransactionSearch(e.target.value)}
          />

          <span>Total Transactions: {transactions.length}</span>
        </div>

        {loading ? (
          <p>Loading transactions...</p>
        ) : error ? (
          <p className="admin-error">{error}</p>
        ) : filteredTransactions.length === 0 ? (
          <p>No transactions found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Account Number</th>
                  <th>Transaction Type</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Transaction Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{transaction.id}</td>
                    <td>{transaction.accountNumber}</td>
                    <td>{transaction.transactionType}</td>
                    <td>
                      ₹{Number(transaction.amount || 0).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </td>
                    <td>{transaction.status}</td>
                    <td>
                      {transaction.transactionDate
                        ? new Date(transaction.transactionDate).toLocaleString("en-IN")
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  function renderFundTransfers() {
    return (
      <div className="admin-info">
        <h2>Fund Transfer Management</h2>
        <p>View all fund transfer records in FinTrust Bank.</p>

        <div className="admin-customer-toolbar">
          <input
            type="text"
            placeholder="Search by sender, receiver or status..."
            value={transferSearch}
            onChange={(e) => setTransferSearch(e.target.value)}
          />

          <span>Total Fund Transfers: {transfers.length}</span>
        </div>

        {loading ? (
          <p>Loading fund transfers...</p>
        ) : error ? (
          <p className="admin-error">{error}</p>
        ) : filteredTransfers.length === 0 ? (
          <p>No fund transfers found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Transfer ID</th>
                  <th>Sender Account</th>
                  <th>Receiver Account</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Transfer Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransfers.map((transfer) => (
                  <tr key={transfer.id}>
                    <td>{transfer.id}</td>
                    <td>{transfer.senderAccountNumber}</td>
                    <td>{transfer.receiverAccountNumber}</td>
                    <td>
                      ₹{Number(transfer.amount || 0).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </td>
                    <td>{transfer.status}</td>
                    <td>
                      {transfer.transferDate
                        ? new Date(transfer.transferDate).toLocaleString("en-IN")
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  function renderBeneficiaries() {
    return (
      <div className="admin-info">
        <h2>Beneficiary Management</h2>
        <p>View and search registered beneficiary details.</p>

        <div className="admin-customer-toolbar">
          <input
            type="text"
            placeholder="Search by name, account number, bank or IFSC..."
            value={beneficiarySearch}
            onChange={(e) => setBeneficiarySearch(e.target.value)}
          />

          <span>Total Beneficiaries: {beneficiaries.length}</span>
        </div>

        {loading ? (
          <p>Loading beneficiaries...</p>
        ) : error ? (
          <p className="admin-error">{error}</p>
        ) : filteredBeneficiaries.length === 0 ? (
          <p>No beneficiaries found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Beneficiary Name</th>
                  <th>Account Number</th>
                  <th>Bank Name</th>
                  <th>IFSC Code</th>
                  <th>Customer ID</th>
                  <th>Created At</th>
                </tr>
              </thead>

              <tbody>
                {filteredBeneficiaries.map((beneficiary) => (
                  <tr key={beneficiary.id}>
                    <td>{beneficiary.id}</td>
                    <td>{beneficiary.beneficiaryName}</td>
                    <td>{beneficiary.accountNumber}</td>
                    <td>{beneficiary.bankName}</td>
                    <td>{beneficiary.ifscCode}</td>
                    <td>{beneficiary.customerId}</td>
                    <td>
                      {beneficiary.createdAt
                        ? new Date(beneficiary.createdAt).toLocaleString("en-IN")
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  function renderPage() {
    if (activePage === "Overview") {
      return renderOverview();
    }

    if (activePage === "Customers") {
      return renderCustomers();
    }

    if (activePage === "Accounts") {
      return renderAccounts();
    }

    if (activePage === "Transactions") {
      return renderTransactions();
    }

    if (activePage === "Fund Transfers") {
      return renderFundTransfers();
    }

    if (activePage === "Beneficiaries") {
      return renderBeneficiaries();
    }

    return null;
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>₹ FinTrust Admin</h2>
        <p className="admin-menu-label">ADMIN MENU</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={
                activePage === item.name
                  ? "admin-nav-item active"
                  : "admin-nav-item"
              }
              onClick={() => setActivePage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <p>Administrator</p>
          <small>{localStorage.getItem("email")}</small>
          <button onClick={onLogout}>Logout</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>{activePage}</h1>
            <p>FinTrust Bank / Admin Panel</p>
          </div>

          <span className="admin-badge">ADMIN</span>
        </header>

        <section className="admin-content">
          {renderPage()}
        </section>

        <footer className="admin-footer">
          © 2026 FinTrust Bank | Administration Panel
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;
