import {
  LayoutDashboard,
  ArrowLeftRight,
  ArrowDownToLine,
  ArrowUpFromLine,
  User,
  Settings,
  CreditCard,
  ChevronRight,
  Wallet,
  ShieldCheck,
  History,
} from "lucide-react";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function Account() {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountNumber, setSelectedAccountNumber] = useState("");
  const [accountType, setAccountType] = useState("SAVINGS");
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const userName = localStorage.getItem("userName") || "Customer";
  const selectedAccount = accounts.find(
    (account) => account.accountNumber === selectedAccountNumber
  ) || accounts[0];

  useEffect(() => {
    let active = true;

    api.get("/accounts")
      .then(({ data }) => {
        if (active) {
          setAccounts(data);
          setSelectedAccountNumber(data[0]?.accountNumber || "");
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Could not load your accounts. Please sign in again."
          );
        }
      })
      .finally(() => {
        if (active) {
          setAccountsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreateAccount = async (event) => {
    event.preventDefault();
    setCreating(true);
    setError("");
    setNotice("");

    try {
      const { data } = await api.post("/accounts", null, {
        params: { accountType },
      });
      setAccounts((previous) => [...previous, data]);
      setSelectedAccountNumber(data.accountNumber);
      setNotice(`Account opened. Your account number is ${data.accountNumber}.`);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not open the account. Please try again."
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="account-page">

      {/* Sidebar */}
      <aside className="account-sidebar">

        {/* Brand */}
        <Link to="/" className="account-brand">
          <div className="brand-icon">
            <CreditCard size={21} />
          </div>

          <span className="brand-name">
            BankFlow
          </span>
        </Link>

        {/* Navigation */}
        <nav className="account-nav">

          {/* Dashboard */}
          <Link
            to="/dashboard"
            className="account-nav-item"
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
            <ChevronRight size={16} />
          </Link>

          {/* Account */}
          <div className="account-nav-section">
            <span className="account-nav-label">
              ACCOUNT
            </span>

            <Link
              to="/account/transfer"
              className="account-nav-item"
            >
              <ArrowLeftRight size={19} />
              <span>Transfer Money</span>
              <ChevronRight size={16} />
            </Link>

            <Link
              to="/account/deposit"
              className="account-nav-item"
            >
              <ArrowDownToLine size={19} />
              <span>Deposit</span>
              <ChevronRight size={16} />
            </Link>

            <Link
              to="/account/withdraw"
              className="account-nav-item"
            >
              <ArrowUpFromLine size={19} />
              <span>Withdraw</span>
              <ChevronRight size={16} />
            </Link>
            <Link to="/transactions" className="account-nav-item">
              <History size={19} />
              <span>Transaction history</span>
              <ChevronRight size={16} />
            </Link>
          </div>

          {/* Personal */}
          <div className="account-nav-section">
            <span className="account-nav-label">
              PERSONAL
            </span>

            <Link
              to="/account/profile"
              className="account-nav-item"
            >
              <User size={19} />
              <span>Profile</span>
              <ChevronRight size={16} />
            </Link>

            <Link
              to="/account/settings"
              className="account-nav-item"
            >
              <Settings size={19} />
              <span>Settings</span>
              <ChevronRight size={16} />
            </Link>
          </div>

        </nav>

        {/* Security */}
        <div className="account-security-box">
          <div className="account-security-icon">
            <ShieldCheck size={19} />
          </div>

          <div>
            <strong>Secure Banking</strong>
            <span>Your account is protected</span>
          </div>
        </div>

      </aside>

      {/* Main Content */}
      <main className="account-main">

        {/* Header */}
        <div className="account-header">
          <div>
            <span className="account-label">
              MY ACCOUNT
            </span>

            <h1>
              Manage your money.
            </h1>

            <p>
              Transfer funds, deposit money, withdraw funds,
              and manage your account.
            </p>
          </div>

          <div className="account-user">
            <div className="account-user-avatar">
              <User size={20} />
            </div>

            <div>
              <strong>{userName}</strong>
              <span>Personal Account</span>
            </div>
          </div>
        </div>

        {accounts.length > 1 && (
          <label className="account-overview-select">
            Account overview
            <select
              value={selectedAccount?.accountNumber || ""}
              onChange={(event) => setSelectedAccountNumber(event.target.value)}
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.accountNumber}>
                  {account.accountType} · {account.accountNumber} · {account.status}
                </option>
              ))}
            </select>
          </label>
        )}

        {/* Balance Card */}
        <section className="account-balance-card">

          <div className="balance-card-content">

            <div className="balance-card-icon">
              <Wallet size={24} />
            </div>

            <div>
              <span>AVAILABLE BALANCE</span>

              <h2>{formatCurrency(selectedAccount?.balance)}</h2>

              <p>
                {selectedAccount
                  ? `Account number ${selectedAccount.accountNumber}`
                  : accountsLoading
                    ? "Loading your accounts..."
                    : "Open an account to start banking"}
              </p>
            </div>

          </div>

          <div className="balance-card-details">

            <div>
              <span>ACCOUNT TYPE</span>
              <strong>{selectedAccount?.accountType || "NOT OPENED"}</strong>
            </div>

            <div>
              <span>STATUS</span>

              <strong className="account-active">
                {selectedAccount?.status || "—"}
              </strong>
            </div>

          </div>

        </section>

        {/* Quick Actions */}
        <section className="account-actions-section">

          <div className="account-section-heading">

            <div>
              <span className="account-label">
                QUICK ACTIONS
              </span>

              <h2>
                What would you like to do?
              </h2>
            </div>

          </div>

          <div className="account-actions-grid">

            {/* Transfer */}
            <Link
              to="/account/transfer"
              className="account-action-card"
            >
              <div className="account-action-icon">
                <ArrowLeftRight size={23} />
              </div>

              <div className="account-action-content">
                <h3>
                  Transfer Money
                </h3>

                <p>
                  Send money securely to another account.
                </p>
              </div>

              <ChevronRight size={19} />
            </Link>

            {/* Deposit */}
            <Link
              to="/account/deposit"
              className="account-action-card"
            >
              <div className="account-action-icon">
                <ArrowDownToLine size={23} />
              </div>

              <div className="account-action-content">
                <h3>
                  Deposit
                </h3>

                <p>
                  Add money to your bank account.
                </p>
              </div>

              <ChevronRight size={19} />
            </Link>

            {/* Withdraw */}
            <Link
              to="/account/withdraw"
              className="account-action-card"
            >
              <div className="account-action-icon">
                <ArrowUpFromLine size={23} />
              </div>

              <div className="account-action-content">
                <h3>
                  Withdraw
                </h3>

                <p>
                  Withdraw money from your account.
                </p>
              </div>

              <ChevronRight size={19} />
            </Link>

            {/* Profile */}
            <Link
              to="/account/profile"
              className="account-action-card"
            >
              <div className="account-action-icon">
                <User size={23} />
              </div>

              <div className="account-action-content">
                <h3>
                  Profile
                </h3>

                <p>
                  View and manage your personal information.
                </p>
              </div>

              <ChevronRight size={19} />
            </Link>

          </div>

        </section>

        {/* Account Information */}
        <section className="account-info-section">

          <div className="account-section-heading">

            <span className="account-label">
              ACCOUNT INFORMATION
            </span>

            <h2>
              Your banking details
            </h2>

          </div>

          <div className="account-details-container">
            <form className="account-open-form" onSubmit={handleCreateAccount}>
              <label htmlFor="accountType">Open a new account</label>
              <select
                id="accountType"
                value={accountType}
                onChange={(event) => setAccountType(event.target.value)}
              >
                <option value="SAVINGS">Savings</option>
                <option value="CURRENT">Current</option>
              </select>
              <button type="submit" disabled={creating || accountsLoading}>
                {creating ? "Opening account..." : "Open account"}
              </button>
            </form>

            {error && <p className="account-message error">{error}</p>}
            {notice && <p className="account-message success">{notice}</p>}

            {accountsLoading ? (
              <p className="account-message">Loading accounts...</p>
            ) : accounts.length ? (
              accounts.map((account) => (
                <div className="account-info-card account-details-card" key={account.id}>
                  <div className="account-info-row">
                    <span>Account ID</span>
                    <strong>{account.id}</strong>
                  </div>
                  <div className="account-info-row">
                    <span>Account Number</span>
                    <strong>{account.accountNumber}</strong>
                  </div>
                  <div className="account-info-row">
                    <span>Account Type</span>
                    <strong>{account.accountType}</strong>
                  </div>
                  <div className="account-info-row">
                    <span>Balance</span>
                    <strong>{formatCurrency(account.balance)}</strong>
                  </div>
                  <div className="account-info-row">
                    <span>Account Status</span>
                    <strong className="account-active">{account.status}</strong>
                  </div>
                </div>
              ))
            ) : (
              <p className="account-message">
                You don’t have an account yet. Choose a type above to open one.
              </p>
            )}
          </div>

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

export default Account;