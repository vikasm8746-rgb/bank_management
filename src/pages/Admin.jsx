import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Building2,
  ShieldCheck,
  ShieldOff,
  RefreshCw,
  LogOut,
  LayoutDashboard,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Search,
} from "lucide-react";
import api from "../api";
import { useToast } from "../context/ToastStore";

const Admin = () => {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [customerSearch, setCustomerSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const { notify } = useToast();

  // =====================================================
  // LOAD ADMIN DATA
  // =====================================================

  const loadAdminData = useCallback(async () => {
    try {
      setError("");

      const [customersResponse, accountsResponse] = await Promise.all([
        api.get("/admin/customers"),
        api.get("/admin/accounts"),
      ]);

      setCustomers(customersResponse.data);
      setAccounts(accountsResponse.data);
      try {
        const { data } = await api.get("/admin/analytics");
        setAnalytics(data);
      } catch (analyticsError) {
        setAnalytics(null);
        setError(
          analyticsError.response?.data?.message ||
            "Customer and account data loaded, but analytics could not be loaded."
        );
      }
    } catch (error) {
      console.error("Admin data error:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("userName");
        localStorage.removeItem("customerId");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("userRole");

        navigate("/login");
        return;
      }

      if (error.response?.status === 403) {
        setError(
          "Access denied. Admin privileges are required."
        );
        return;
      }

      setError("Unable to load admin data.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // =====================================================
  // LOAD DATA WHEN PAGE OPENS
  // =====================================================

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadAdminData();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [loadAdminData]);

  // =====================================================
  // BLOCK ACCOUNT
  // =====================================================

  const handleBlock = async (accountNumber) => {
    try {
      setActionLoading(accountNumber);

      await api.put(
        `/admin/accounts/${accountNumber}/block`
      );

      await loadAdminData();

      notify("Account blocked successfully.");
    } catch (error) {
      console.error("Block account error:", error);

      notify(
        error.response?.data?.message ||
          "Unable to block the account.",
        "error"
      );
    } finally {
      setActionLoading("");
    }
  };

  // =====================================================
  // UNBLOCK ACCOUNT
  // =====================================================

  const handleUnblock = async (accountNumber) => {
    try {
      setActionLoading(accountNumber);

      await api.put(
        `/admin/accounts/${accountNumber}/unblock`
      );

      await loadAdminData();

      notify("Account unblocked successfully.");
    } catch (error) {
      console.error("Unblock account error:", error);

      notify(
        error.response?.data?.message ||
          "Unable to unblock the account.",
        "error"
      );
    } finally {
      setActionLoading("");
    }
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("customerId");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");

    navigate("/login");
  };

  // =====================================================
  // STATISTICS
  // =====================================================

  const activeAccounts = accounts.filter(
    (account) => account.status === "ACTIVE"
  ).length;

  const blockedAccounts = accounts.filter(
    (account) => account.status === "BLOCKED"
  ).length;
  const visibleCustomers = customers.filter((customer) =>
    [customer.name, customer.email, customer.phone]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(customerSearch.toLowerCase()))
  );

  // =====================================================
  // LOADING SCREEN
  // =====================================================

  if (loading) {
    return (
      <div className="admin-loading">
        <RefreshCw
          size={28}
          className="admin-loading-icon"
        />

        <p>Loading Admin Dashboard...</p>
      </div>
    );
  }

  // =====================================================
  // ADMIN DASHBOARD
  // =====================================================

  return (
    <div className="admin-page">

      {/* =================================================
          SIDEBAR
          ================================================= */}

      <aside className="admin-sidebar">

        {/* LOGO */}

        <div className="admin-logo">

          <div className="admin-logo-icon">
            <Building2 size={22} />
          </div>

          <div>
            <h2>BankFlow</h2>
            <span>Administration</span>
          </div>

        </div>

        {/* NAVIGATION */}

        <nav className="admin-nav">

          {/* DASHBOARD */}

          <button
            type="button"
            className="admin-nav-item active"
          >
            <LayoutDashboard size={18} />
            Dashboard
          </button>

          {/* CUSTOMERS */}

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => {
              document
                .getElementById("customers-section")
                ?.scrollIntoView({
                  behavior: "smooth",
                });
            }}
          >
            <Users size={18} />
            Customers
          </button>

          {/* ACCOUNTS */}

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => {
              document
                .getElementById("accounts-section")
                ?.scrollIntoView({
                  behavior: "smooth",
                });
            }}
          >
            <Building2 size={18} />
            Accounts
          </button>

        </nav>

        {/* LOGOUT */}

        <button
          type="button"
          className="admin-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>

      </aside>

      {/* =================================================
          MAIN CONTENT
          ================================================= */}

      <main className="admin-main">

        {/* HEADER */}

        <header className="admin-header">

          <div>

            <p className="admin-label">
              ADMINISTRATION
            </p>

            <h1>Admin Dashboard</h1>

            <p className="admin-subtitle">
              Manage customers and bank accounts
            </p>

          </div>

          {/* REFRESH */}

          <button
            type="button"
            className="admin-refresh"
            onClick={loadAdminData}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </header>

        {/* ERROR */}

        {error && (
          <div className="admin-error">
            {error}
          </div>
        )}

        {/* =================================================
            STATISTICS
            ================================================= */}

        <section className="admin-stats">

          {/* TOTAL CUSTOMERS */}

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <Users size={22} />
            </div>

            <div>
              <span>Total Customers</span>

              <strong>
                {analytics?.customerCount ?? customers.length}
              </strong>
            </div>

          </div>

          {/* TOTAL ACCOUNTS */}

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <Building2 size={22} />
            </div>

            <div>
              <span>Total Accounts</span>

              <strong>
                {analytics?.accountCount ?? accounts.length}
              </strong>
            </div>

          </div>

          {/* ACTIVE ACCOUNTS */}

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <ShieldCheck size={22} />
            </div>

            <div>
              <span>Active Accounts</span>

              <strong>
                {analytics?.activeAccountCount ?? activeAccounts}
              </strong>
            </div>

          </div>

          {/* BLOCKED ACCOUNTS */}

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <ShieldOff size={22} />
            </div>

            <div>
              <span>Blocked Accounts</span>

              <strong>
                {analytics?.blockedAccountCount ?? blockedAccounts}
              </strong>
            </div>

          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon"><ArrowLeftRight size={22} /></div>
            <div><span>Total Transactions</span><strong>{analytics?.transactionCount ?? 0}</strong></div>
          </div>

        </section>

        <section className="admin-analytics-section">
          <div className="admin-section-header">
            <div><h2>Transaction analytics</h2><p>Recorded transaction count and value by type</p></div>
          </div>
          <div className="admin-analytics-grid">
            <article className="admin-analytics-item">
              <span><ArrowDownLeft size={17} /> Deposits</span>
              <strong>{analytics?.depositCount ?? 0}</strong>
              <small>Volume {formatCurrency(analytics?.depositVolume)}</small>
            </article>
            <article className="admin-analytics-item">
              <span><ArrowUpRight size={17} /> Withdrawals</span>
              <strong>{analytics?.withdrawalCount ?? 0}</strong>
              <small>Volume {formatCurrency(analytics?.withdrawalVolume)}</small>
            </article>
            <article className="admin-analytics-item">
              <span><ArrowLeftRight size={17} /> Transfers</span>
              <strong>{analytics?.transferCount ?? 0}</strong>
              <small>Volume {formatCurrency(analytics?.transferVolume)}</small>
            </article>
          </div>
        </section>

        {/* =================================================
            CUSTOMERS SECTION
            ================================================= */}

        <section
          className="admin-section"
          id="customers-section"
        >

          {/* SECTION HEADER */}

          <div className="admin-section-header">

            <div>
              <h2>Customers</h2>

              <p>
                Registered BankFlow customers
              </p>
            </div>

            <span className="admin-count">
              {visibleCustomers.length}
            </span>

          </div>

          <label className="admin-customer-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search customers by name, email, or phone"
              value={customerSearch}
              onChange={(event) => setCustomerSearch(event.target.value)}
            />
          </label>

          {/* CUSTOMER TABLE */}

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                </tr>
              </thead>

              <tbody>

                {visibleCustomers.length === 0 ? (

                  <tr>
                    <td
                      colSpan="5"
                      className="admin-empty"
                    >
                      No customers found.
                    </td>
                  </tr>

                ) : (

                  visibleCustomers.map((customer) => (

                    <tr key={customer.id}>

                      <td>
                        #{customer.id}
                      </td>

                      <td>
                        <strong>
                          {customer.name}
                        </strong>
                      </td>

                      <td>
                        {customer.email}
                      </td>

                      <td>
                        {customer.phone || "—"}
                      </td>

                      <td>
                        <span className="admin-role">
                          {customer.role}
                        </span>
                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* =================================================
            ACCOUNTS SECTION
            ================================================= */}

        <section
          className="admin-section"
          id="accounts-section"
        >

          {/* SECTION HEADER */}

          <div className="admin-section-header">

            <div>
              <h2>Bank Accounts</h2>

              <p>
                Manage customer bank accounts
              </p>
            </div>

            <span className="admin-count">
              {accounts.length}
            </span>

          </div>

          {/* ACCOUNT TABLE */}

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>
                <tr>
                  <th>Account Number</th>
                  <th>Type</th>
                  <th>Balance</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {accounts.length === 0 ? (

                  <tr>
                    <td
                      colSpan="5"
                      className="admin-empty"
                    >
                      No accounts found.
                    </td>
                  </tr>

                ) : (

                  accounts.map((account) => (

                    <tr key={account.id}>

                      {/* ACCOUNT NUMBER */}

                      <td>
                        <strong>
                          {account.accountNumber}
                        </strong>
                      </td>

                      {/* ACCOUNT TYPE */}

                      <td>
                        {account.accountType || "—"}
                      </td>

                      {/* BALANCE */}

                      <td>
                        ₹
                        {Number(
                          account.balance || 0
                        ).toLocaleString("en-IN")}
                      </td>

                      {/* STATUS */}

                      <td>

                        <span
                          className={`admin-status ${
                            account.status === "ACTIVE"
                              ? "active"
                              : account.status === "BLOCKED"
                              ? "blocked"
                              : "closed"
                          }`}
                        >
                          {account.status}
                        </span>

                      </td>

                      {/* ACTION */}

                      <td>

                        {account.status === "BLOCKED" ? (

                          <button
                            type="button"
                            className="admin-action-button unblock"
                            disabled={
                              actionLoading ===
                              account.accountNumber
                            }
                            onClick={() =>
                              handleUnblock(
                                account.accountNumber
                              )
                            }
                          >

                            <ShieldCheck size={15} />

                            {actionLoading ===
                            account.accountNumber
                              ? "Processing..."
                              : "Unblock"}

                          </button>

                        ) : account.status === "ACTIVE" ? (

                          <button
                            type="button"
                            className="admin-action-button block"
                            disabled={
                              actionLoading ===
                              account.accountNumber
                            }
                            onClick={() =>
                              handleBlock(
                                account.accountNumber
                              )
                            }
                          >

                            <ShieldOff size={15} />

                            {actionLoading ===
                            account.accountNumber
                              ? "Processing..."
                              : "Block"}

                          </button>

                        ) : (

                          <span className="admin-disabled">
                            Closed
                          </span>

                        )}

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </section>

      </main>

    </div>
  );
};

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default Admin;