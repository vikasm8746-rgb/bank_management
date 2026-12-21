import {
  ArrowLeft,
  ArrowDownToLine,
  CreditCard,
  ShieldCheck,
  Wallet,
  IndianRupee,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import TransactionReceipt from "../components/TransactionReceipt";
import { useToast } from "../context/ToastStore";

function Deposit() {
  const { notify } = useToast();
  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [accounts, setAccounts] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const selectedAccount = accounts.find(
    (account) => account.accountNumber === accountNumber
  );

  useEffect(() => {
    let active = true;
    api.get("/accounts")
      .then(({ data }) => {
        if (active) {
          setAccounts(data);
          setAccountNumber(data[0]?.accountNumber || "");
        }
      })
      .catch((error) => {
        if (active) {
          setLoadError(
            error.response?.data?.message ||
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

  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = Number(amount);
    if (!selectedAccount || !Number.isFinite(value) || value < 1) {
      notify("Select an active account and enter a valid amount of at least ₹1.00.", "error");
      return;
    }
    if (selectedAccount.status !== "ACTIVE") {
      notify("This account is blocked and cannot accept deposits.", "error");
      return;
    }

    try {
      setLoading(true);
      const { data: transaction } = await api.post(
        `/transactions/${encodeURIComponent(accountNumber)}/deposit`,
        { amount: value }
      );
      const updatedAccount = {
        ...selectedAccount,
        balance: transaction.receiverBalanceAfter,
      };
      setAccounts((current) =>
        current.map((account) =>
          account.accountNumber === accountNumber ? updatedAccount : account
        )
      );
      setReceipt({ transaction, account: updatedAccount });
      setAmount("");
      notify("Cash deposit recorded successfully.");
    } catch (error) {
      notify(
        error.response?.data?.message ||
          "Deposit failed. Your balance was not changed.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="transaction-page">
      <header className="transaction-header">
        <Link to="/dashboard" className="transaction-back"><ArrowLeft size={18} />Back to Dashboard</Link>
        <Link to="/" className="transaction-brand"><div className="brand-icon"><CreditCard size={20} /></div><span className="brand-name">BankFlow</span></Link>
      </header>
      <main className="transaction-main">
        <div className="transaction-container">
          <div className="transaction-intro">
            <span className="account-label">DEPOSIT MONEY</span>
            <h1>Add money<br /><span>to your account.</span></h1>
            <p>Record a cash deposit in your BankFlow account and see the updated balance immediately.</p>
            <div className="transaction-benefits">
              <div className="transaction-benefit"><div className="transaction-benefit-icon"><Wallet size={18} /></div><div><strong>Balance updates</strong><span>Your account balance and transaction history update after the deposit is recorded.</span></div></div>
              <div className="transaction-benefit"><div className="transaction-benefit-icon"><ShieldCheck size={18} /></div><div><strong>Protected record</strong><span>Only you can deposit to accounts owned by your signed-in profile.</span></div></div>
              <div className="transaction-benefit"><div className="transaction-benefit-icon"><ArrowDownToLine size={18} /></div><div><strong>Cash deposit mode</strong><span>This records a cash deposit in the application; it does not charge a card or connect to a payment provider.</span></div></div>
            </div>
          </div>
          <div className="transaction-card">
            <div className="transaction-card-header"><div className="transaction-card-icon"><ArrowDownToLine size={22} /></div><div><span>DEPOSIT</span><h2>Add funds</h2></div></div>
            {loadError && <p className="transaction-inline-error" role="alert">{loadError}</p>}
            <form className="transaction-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="accountNumber">Account</label>
                <div className="input-wrapper"><CreditCard size={18} /><select id="accountNumber" value={accountNumber} onChange={(event) => { setAccountNumber(event.target.value); setReceipt(null); }} required disabled={accountsLoading || accounts.length === 0}>
                  <option value="">{accountsLoading ? "Loading accounts..." : "Select an account"}</option>
                  {accounts.map((account) => <option key={account.id} value={account.accountNumber} disabled={account.status !== "ACTIVE"}>{account.accountType} · {account.accountNumber} · {account.status}</option>)}
                </select></div>
                {selectedAccount && <span className="input-hint">Current balance: {formatCurrency(selectedAccount.balance)}</span>}
                {!accountsLoading && accounts.length === 0 && !loadError && <span className="input-hint">Open an account before depositing. <Link to="/account">Open an account</Link>.</span>}
              </div>
              <div className="form-group">
                <label htmlFor="amount">Deposit amount</label>
                <div className="input-wrapper"><IndianRupee size={18} /><input id="amount" type="number" min="1" step="0.01" max="9999999999999.99" placeholder="Enter deposit amount" value={amount} onChange={(event) => { setAmount(event.target.value); setReceipt(null); }} required /></div>
              </div>
              {Number(amount) > 0 && selectedAccount && <div className="transaction-summary"><span>Balance after deposit</span><strong>{formatCurrency(Number(selectedAccount.balance) + Number(amount))}</strong></div>}
              <button type="submit" className="transaction-submit" disabled={loading || accountsLoading || !selectedAccount || selectedAccount.status !== "ACTIVE"}>
                {loading ? "Recording deposit..." : <>Record cash deposit <ArrowDownToLine size={17} /></>}
              </button>
            </form>
            <div className="transaction-security"><ShieldCheck size={16} /><span>Deposits are saved to the existing BankFlow database.</span></div>
            <TransactionReceipt transaction={receipt?.transaction} title="Cash deposit" accountNumber={receipt?.account?.accountNumber} updatedBalance={receipt?.account?.balance} />
          </div>
        </div>
      </main>
    </div>
  );
}

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default Deposit;
