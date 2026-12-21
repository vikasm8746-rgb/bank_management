import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  CreditCard,
  LogOut,
  Menu,
  Plus,
  Send,
  Settings,
  User,
  WalletCards,
  X,
  MoreHorizontal,
  Eye,
  EyeOff,
  History,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountNumber, setSelectedAccountNumber] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [showBalances, setShowBalances] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [notificationError, setNotificationError] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const navigate = useNavigate();
  const userName = localStorage.getItem("userName") || "Customer";
  const userRole = localStorage.getItem("userRole") || "Customer";
  const userInitials = userName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const selectedAccount = accounts.find(
    (account) => account.accountNumber === selectedAccountNumber
  );

  useEffect(() => {
    let active = true;

    api.get("/accounts")
      .then(({ data }) => {
        if (active) {
          setAccounts(data);
          setSelectedAccountNumber(data[0]?.accountNumber || "");
          setLoadError("");
        }
      })
      .catch((error) => {
        if (active) {
          setLoadError(
            error.response?.data?.message ||
              "Could not load your accounts. Please sign in again."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all(
      accounts.map((account) =>
        api.get(`/transactions/${encodeURIComponent(account.accountNumber)}`)
      )
    )
      .then((responses) => {
        if (active) {
          const uniqueTransactions = new Map();
          responses.forEach(({ data }) => {
            data.forEach((transaction) => {
              uniqueTransactions.set(transaction.id, transaction);
            });
          });
          setTransactions(
            [...uniqueTransactions.values()].sort(
              (left, right) =>
                new Date(right.transactionDate) - new Date(left.transactionDate)
            )
          );
          setLoadError("");
        }
      })
      .catch((error) => {
        if (active) {
          setLoadError(
            error.response?.data?.message ||
              "Could not load transaction history."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [accounts]);

  useEffect(() => {
    let active = true;
    api.get("/notifications")
      .then(({ data }) => {
        if (active) {
          setNotifications(data);
          setNotificationError("");
        }
      })
      .catch((error) => {
        if (active) {
          setNotificationError(
            error.response?.data?.message || "Could not load notifications."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const accountTotals = useMemo(() => {
    const accountNumbers = new Set(
      accounts.map((account) => account.accountNumber)
    );
    const currentMonth = new Date();

    return transactions.reduce(
      (totals, transaction) => {
        const amount = Number(transaction.amount);
        const received = accountNumbers.has(transaction.receiverAccountNumber);
        const spent = accountNumbers.has(transaction.senderAccountNumber);
        const date = new Date(transaction.transactionDate);
        const isCurrentMonth =
          date.getFullYear() === currentMonth.getFullYear() &&
          date.getMonth() === currentMonth.getMonth();

        if (received) {
          totals.received += amount;
          if (isCurrentMonth) {
            totals.monthlyReceived += amount;
          }
        }
        if (spent) {
          totals.spent += amount;
          if (isCurrentMonth) {
            totals.monthlySpent += amount;
          }
        }
        return totals;
      },
      { received: 0, spent: 0, monthlyReceived: 0, monthlySpent: 0 }
    );
  }, [accounts, transactions]);

  const balanceTotals = useMemo(
    () =>
      accounts.reduce(
        (totals, account) => {
          const balance = Number(account.balance || 0);
          totals.total += balance;
          if (account.accountType === "SAVINGS") {
            totals.savings += balance;
          }
          if (account.accountType === "CURRENT") {
            totals.current += balance;
          }
          return totals;
        },
        { total: 0, savings: 0, current: 0 }
      ),
    [accounts]
  );

  const unreadNotifications = notifications.filter(
    (notification) => !notification.read
  ).length;

  const markNotificationRead = async (notification) => {
    if (notification.read) {
      return;
    }
    try {
      const { data } = await api.put(`/notifications/${notification.id}/read`);
      setNotifications((current) =>
        current.map((item) => (item.id === data.id ? data : item))
      );
    } catch (error) {
      setNotificationError(
        error.response?.data?.message || "Could not update this notification."
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("customerId");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");
    navigate("/login");
  };

  return (
    <div className="dashboard">

      {/*  SIDEBAR  */}

      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >

        {/* LOGO */}

        <div className="dashboard-logo">

          <Link to="/" className="dashboard-logo-link">
            <div className="brand-icon">
              <CreditCard size={20} />
            </div>

            <span>
              BankFlow
            </span>
          </Link>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>

        </div>


        {/* NAVIGATION */}

        <nav className="dashboard-nav">

          {/* MAIN MENU */}

          <p className="nav-section-title">
            MAIN MENU
          </p>


          {/* Dashboard */}

          <Link
            to="/dashboard"
            className="dashboard-nav-item active"
            onClick={() => setSidebarOpen(false)}
          >
            <WalletCards size={18} />
            <span>Dashboard</span>
          </Link>


          {/* My Account */}

          <Link
            to="/account"
            className="dashboard-nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <CreditCard size={18} />
            <span>My Account</span>
          </Link>


          {/* Transfer Money */}

          <Link
            to="/account/transfer"
            className="dashboard-nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <Send size={18} />
            <span>Transfer Money</span>
          </Link>


          {/* Deposit */}

          <Link
            to="/account/deposit"
            className="dashboard-nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <Plus size={18} />
            <span>Deposit</span>
          </Link>


          {/* Withdraw */}

          <Link
            to="/account/withdraw"
            className="dashboard-nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <ArrowUpRight size={18} />
            <span>Withdraw</span>
          </Link>

          <Link
            to="/transactions"
            className="dashboard-nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <History size={18} />
            <span>Transaction history</span>
          </Link>


          {/* ACCOUNT */}

          <p className="nav-section-title second">
            ACCOUNT
          </p>


          {/* Profile */}

          <Link
            to="/account/profile"
            className="dashboard-nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <User size={18} />
            <span>Profile</span>
          </Link>


          {/* Settings */}

          <Link
            to="/account/settings"
            className="dashboard-nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <Settings size={18} />
            <span>Settings</span>
          </Link>

        </nav>


        {/* LOGOUT */}

        <button
          type="button"
          className="dashboard-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>

      </aside>


      {/*  MAIN  */}

      <main className="dashboard-main">

        {/* HEADER */}

        <header className="dashboard-header">

          <div className="dashboard-header-left">

            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>


            <div>

              <h1>
              Welcome, {userName} 👋
              </h1>

              <p>
                Here's what's happening with your account.
              </p>

            </div>

          </div>


          <div className="dashboard-header-actions">

            <button
              type="button"
              className="notification-button"
              aria-label={`Notifications, ${unreadNotifications} unread`}
              aria-expanded={notificationsOpen}
              onClick={() => setNotificationsOpen((open) => !open)}
            >
              <Bell size={19} />
              {unreadNotifications > 0 && (
                <span className="notification-count">
                  {unreadNotifications > 9 ? "9+" : unreadNotifications}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="notification-popover">
                <div className="notification-popover-header">
                  <strong>Notifications</strong>
                  <span>{unreadNotifications} unread</span>
                </div>
                {notifications.length ? notifications.slice(0, 8).map((notification) => (
                  <button
                    type="button"
                    className={`notification-item ${notification.read ? "" : "unread"}`}
                    key={notification.id}
                    onClick={() => markNotificationRead(notification)}
                  >
                    <span>{notification.message}</span>
                    <small>{formatTransactionDate(notification.createdAt)}</small>
                  </button>
                )) : (
                  <p className="notification-empty">
                    {notificationError || "No notifications yet."}
                  </p>
                )}
              </div>
            )}

            <div className="profile-mini">

              <div className="profile-avatar">
                {userInitials}
              </div>

              <div>

                <strong>
                  {userName}
                </strong>

                <span>
                  {userRole}
                </span>

              </div>

            </div>

          </div>

        </header>


        {/*  STATISTICS  */}

        <section className="dashboard-stats">

          {/* BALANCE */}

          <div className="balance-card">

            <div className="balance-card-top">

              <div>

                <span>
                  TOTAL BALANCE
                </span>

                <h2>
                  {showBalances ? formatCurrency(balanceTotals.total) : "••••••"}
                </h2>

              </div>


              <button
                type="button"
                className="balance-icon balance-visibility-toggle"
                onClick={() => setShowBalances((visible) => !visible)}
                aria-label={showBalances ? "Hide balances" : "Show balances"}
                title={showBalances ? "Hide balances" : "Show balances"}
              >
                {showBalances ? <Eye size={21} /> : <EyeOff size={21} />}
              </button>

            </div>


            <div className="balance-card-bottom">

              <span>
                Available balance
              </span>

              <strong>
                  {accounts.length
                    ? `${accounts.length} account${accounts.length === 1 ? "" : "s"}`
                    : "No account"}
              </strong>

            </div>

          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <CreditCard size={19} />
            </div>
            <span>Savings balance</span>
            <strong>{showBalances ? formatCurrency(balanceTotals.savings) : "••••••"}</strong>
            <small>{accounts.filter((account) => account.accountType === "SAVINGS").length} savings accounts</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">
              <CreditCard size={19} />
            </div>
            <span>Current balance</span>
            <strong>{showBalances ? formatCurrency(balanceTotals.current) : "••••••"}</strong>
            <small>{accounts.filter((account) => account.accountType === "CURRENT").length} current accounts</small>
          </div>

          {/* MONEY RECEIVED */}
          <div className="stat-card">
            <div className="stat-icon green">

              <ArrowDownLeft size={19} />

            </div>

            <span>
              Income this month
            </span>

            <strong>
              {formatCurrency(accountTotals.monthlyReceived)}
            </strong>

            <small>
              This month
            </small>

          </div>


          {/* MONEY SPENT */}

          <div className="stat-card">

            <div className="stat-icon red">

              <ArrowUpRight size={19} />

            </div>

            <span>
              Expenses this month
            </span>

            <strong>
              {formatCurrency(accountTotals.monthlySpent)}
            </strong>

            <small>
              This month
            </small>

          </div>

        </section>


        {/* ================= ACCOUNT + QUICK ACTIONS ================= */}

        <section className="dashboard-content-grid">


          {/* ACCOUNT */}

          <div className="dashboard-panel">

            <div className="panel-header">

              <div>

                <h3>
                  My Account
                </h3>

                <p>
                    {selectedAccount
                      ? `${selectedAccount.accountType} account`
                      : "Open an account to start banking"}
                </p>

              </div>


              <Link
                to="/account"
                className="panel-action"
              >
                View
              </Link>

            </div>


            {selectedAccount ? (
              <div className="account-card">
                <div className="account-card-top">
                  <div className="account-card-icon">
                    <CreditCard size={20} />
                  </div>
                  <span>{selectedAccount.accountType}</span>
                </div>
                <p>Account Number</p>
                <strong className="account-number">
                  {selectedAccount.accountNumber}
                </strong>
                <small>Account ID: {selectedAccount.id}</small>
                <div className="account-card-footer">
                  <div>
                    <span>Balance</span>
                    <strong>{showBalances ? formatCurrency(selectedAccount.balance) : "••••••"}</strong>
                  </div>
                  <div>
                    <span>Status</span>
                    <strong className="account-active">
                      ● {selectedAccount.status}
                    </strong>
                  </div>
                </div>
              </div>
            ) : (
              <div className="account-card">
                <p>{loadError || "You have not opened a bank account yet."}</p>
                <Link to="/account" className="panel-action">
                  Open an account
                </Link>
              </div>
            )}

            {accounts.length > 1 && (
              <label className="account-select-label">
                View account
                <select
                  value={selectedAccountNumber}
                  onChange={(event) => {
                    setSelectedAccountNumber(event.target.value);
                  }}
                >
                  {accounts.map((account) => (
                    <option key={account.id} value={account.accountNumber}>
                      ID {account.id} · {account.accountType} · {account.accountNumber}
                    </option>
                  ))}
                </select>
              </label>
            )}

          </div>


          {/* QUICK ACTIONS */}

          <div className="dashboard-panel">

            <div className="panel-header">

              <div>

                <h3>
                  Quick Actions
                </h3>

                <p>
                  Manage your money
                </p>

              </div>

            </div>


            <div className="quick-actions">


              {/* Transfer */}

              <Link
                to="/account/transfer"
                className="quick-action-button"
              >

                <div className="quick-icon blue">
                  <Send size={18} />
                </div>

                <span>
                  Transfer
                </span>

              </Link>


              {/* Deposit */}

              <Link
                to="/account/deposit"
                className="quick-action-button"
              >

                <div className="quick-icon green">
                  <ArrowDownLeft size={18} />
                </div>

                <span>
                  Deposit
                </span>

              </Link>


              {/* Withdraw */}

              <Link
                to="/account/withdraw"
                className="quick-action-button"
              >

                <div className="quick-icon orange">
                  <ArrowUpRight size={18} />
                </div>

                <span>
                  Withdraw
                </span>

              </Link>


              {/* Accounts */}

              <Link
                to="/account"
                className="quick-action-button"
              >

                <div className="quick-icon purple">
                  <CreditCard size={18} />
                </div>

                <span>
                  Accounts
                </span>

              </Link>

            </div>

          </div>

        </section>


        {/* ================= TRANSACTIONS ================= */}

        <section className="dashboard-panel transactions-panel">

          <div className="panel-header">

            <div>

              <h3>
                Recent Transactions
              </h3>

              <p>
                Your latest account activity
              </p>

            </div>


            <div className="transaction-actions">

              <Link to="/transactions" className="export-button">

                <History size={14} />

                View statement

              </Link>


              <Link to="/transactions" className="panel-action">
                All history
              </Link>

            </div>

          </div>


          <div className="transaction-list">
            {transactions.length ? transactions.slice(0, 5).map((transaction) => {
              const incoming = accounts.some(
                (account) => account.accountNumber === transaction.receiverAccountNumber
              );
              const positive = incoming;
              const title = transaction.transactionType === "DEPOSIT"
                ? "Deposit"
                : transaction.transactionType === "WITHDRAW"
                  ? "Withdrawal"
                  : incoming
                    ? "Transfer received"
                    : "Transfer sent";

              return (
                <Transaction
                  key={transaction.id}
                  icon={positive
                    ? <ArrowDownLeft size={18} />
                    : <ArrowUpRight size={18} />}
                  title={title}
                  subtitle={transaction.description || transaction.transactionReference}
                  amount={`${positive ? "+" : "-"} ${formatCurrency(transaction.amount)}`}
                  positive={positive}
                  date={formatTransactionDate(transaction.transactionDate)}
                  status="Completed"
                />
              );
            }) : (
              <p className="empty-transactions">
                {loadError || (selectedAccount
                  ? "No transactions for this account yet."
                  : "Open an account to view transactions.")}
              </p>
            )}
          </div>

        </section>


        {/* ================= SECURITY BANNER ================= */}

        <section className="dashboard-security-banner">

          <div className="dashboard-security-icon">

            <Eye size={20} />

          </div>


          <div>

            <strong>
              Your account is protected
            </strong>

            <p>
              BankFlow uses secure authentication to protect
              your account and transactions.
            </p>

          </div>


          <span className="security-banner-status">
            Secure
          </span>

        </section>

      </main>

    </div>
  );
}

function formatCurrency(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatTransactionDate(value) {
  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}


/* TRANSACTION COMPONENT */

function Transaction({
  icon,
  title,
  subtitle,
  amount,
  positive,
  date,
  status,
}) {

  return (

    <div className="transaction-row">

      {/* ICON */}

      <div
        className={`transaction-row-icon ${
          positive
            ? "positive"
            : "negative"
        }`}
      >
        {icon}
      </div>


      {/* INFORMATION */}

      <div className="transaction-row-info">

        <strong>
          {title}
        </strong>

        <span>
          {subtitle}
        </span>

      </div>


      {/* DATE */}

      <span className="transaction-date">
        {date}
      </span>


      {/* STATUS */}

      <span className="transaction-status">
        {status}
      </span>


      {/* AMOUNT */}

      <strong
        className={`transaction-amount ${
          positive
            ? "positive-text"
            : "negative-text"
        }`}
      >
        {amount}
      </strong>


      {/* MORE */}

      <button className="transaction-more">

        <MoreHorizontal size={17} />

      </button>

    </div>
  );
}

export default Dashboard;