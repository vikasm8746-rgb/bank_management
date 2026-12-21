import {
  ArrowLeft,
  ArrowLeftRight,
  CreditCard,
  ShieldCheck,
  Send,
  User,
  IndianRupee,
  CheckCircle2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import TransactionReceipt from "../components/TransactionReceipt";
import { useToast } from "../context/ToastStore";

function Transfer() {
  const { notify } = useToast();
  const [formData, setFormData] = useState({
    senderAccountNumber: "",
    receiverAccountNumber: "",
    amount: "",
    description: "",
  });
  const [accounts, setAccounts] = useState([]);
  const [recipient, setRecipient] = useState(null);
  const [recipientLoading, setRecipientLoading] = useState(false);
  const [recipientError, setRecipientError] = useState("");
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const senderAccount = accounts.find(
    (account) => account.accountNumber === formData.senderAccountNumber
  );
  const amount = Number(formData.amount);
  const remainingBalance = Number(senderAccount?.balance || 0) - amount;
  const canSubmit = Boolean(
    senderAccount &&
      senderAccount.status === "ACTIVE" &&
      recipient &&
      recipient.accountNumber === formData.receiverAccountNumber &&
      recipient.status === "ACTIVE" &&
      amount >= 1 &&
      amount <= Number(senderAccount.balance)
  );

  useEffect(() => {
    let active = true;
    api.get("/accounts")
      .then(({ data }) => {
        if (active) {
          setAccounts(data);
          setFormData((previous) => ({
            ...previous,
            senderAccountNumber:
              previous.senderAccountNumber || data[0]?.accountNumber || "",
          }));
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

  useEffect(() => {
    const accountNumber = formData.receiverAccountNumber.trim();
    if (
      !/^\d{10}$/.test(accountNumber) ||
      accountNumber === formData.senderAccountNumber
    ) {
      return undefined;
    }

    let active = true;
    const timer = window.setTimeout(() => {
      setRecipientLoading(true);
      api.get(`/accounts/recipient/${encodeURIComponent(accountNumber)}`)
        .then(({ data }) => {
          if (active) {
            setRecipient(data);
            setRecipientError("");
          }
        })
        .catch((error) => {
          if (active) {
            setRecipientError(
              error.response?.data?.message || "Recipient account was not found."
            );
          }
        })
        .finally(() => {
          if (active) {
            setRecipientLoading(false);
          }
        });
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [formData.receiverAccountNumber, formData.senderAccountNumber]);

  const senderLabel = useMemo(
    () =>
      senderAccount
        ? `${senderAccount.accountType} · ${senderAccount.accountNumber}`
        : "Select your account",
    [senderAccount]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setReceipt(null);
    if (name === "receiverAccountNumber") {
      setRecipient(null);
      setRecipientLoading(false);
      const trimmedValue = value.trim();
      setRecipientError(
        trimmedValue.length >= 10 && !/^\d{10}$/.test(trimmedValue)
          ? "Enter a valid 10-digit BankFlow account number."
          : trimmedValue === formData.senderAccountNumber
            ? "Choose a different account from your sending account."
            : ""
      );
    } else if (name === "senderAccountNumber") {
      setRecipient(null);
      setRecipientLoading(false);
      setRecipientError(
        formData.receiverAccountNumber === value
          ? "Choose a different account from your sending account."
          : ""
      );
    }
  };

  const handleReview = (event) => {
    event.preventDefault();
    if (!canSubmit) {
      notify(
        recipientError ||
          "Select a valid recipient and enter an amount within your available balance.",
        "error"
      );
      return;
    }
    setReviewOpen(true);
  };

  const confirmTransfer = async () => {
    try {
      setLoading(true);
      const { data } = await api.post(
        `/transactions/${encodeURIComponent(formData.senderAccountNumber)}/transfer`,
        {
          receiverAccountNumber: formData.receiverAccountNumber,
          amount,
          description: formData.description.trim() || "Account transfer",
        }
      );
      const updatedSenderBalance = data.senderBalanceAfter;
      setAccounts((current) =>
        current.map((account) =>
          account.accountNumber === formData.senderAccountNumber
            ? { ...account, balance: updatedSenderBalance }
            : account
        )
      );
      setReceipt({
        transaction: data,
        updatedBalance: updatedSenderBalance,
        receiverAccountNumber: formData.receiverAccountNumber,
      });
      setReviewOpen(false);
      setFormData((previous) => ({
        ...previous,
        receiverAccountNumber: "",
        amount: "",
        description: "",
      }));
      notify("Transfer sent successfully.");
    } catch (error) {
      notify(
        error.response?.data?.message ||
          "Transfer failed. No funds were moved; please verify the details and try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="transaction-page">
      <header className="transaction-header">
        <Link to="/dashboard" className="transaction-back">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>
        <Link to="/" className="transaction-brand">
          <div className="brand-icon"><CreditCard size={20} /></div>
          <span className="brand-name">BankFlow</span>
        </Link>
      </header>

      <main className="transaction-main">
        <div className="transaction-container">
          <div className="transaction-intro">
            <span className="account-label">MONEY TRANSFER</span>
            <h1>Send money<br /><span>securely.</span></h1>
            <p>Review the recipient and available balance before confirming your BankFlow transfer.</p>
            <div className="transaction-benefits">
              <div className="transaction-benefit">
                <div className="transaction-benefit-icon"><Send size={18} /></div>
                <div><strong>Confirm every detail</strong><span>Review the sender, recipient, amount, and remaining balance before sending.</span></div>
              </div>
              <div className="transaction-benefit">
                <div className="transaction-benefit-icon"><ShieldCheck size={18} /></div>
                <div><strong>Protected transactions</strong><span>Your transfer is authenticated and recorded atomically.</span></div>
              </div>
            </div>
          </div>

          <div className="transaction-card">
            <div className="transaction-card-header">
              <div className="transaction-card-icon"><ArrowLeftRight size={22} /></div>
              <div><span>TRANSFER MONEY</span><h2>Make a transfer</h2></div>
            </div>

            {loadError && <p className="transaction-inline-error" role="alert">{loadError}</p>}
            <form className="transaction-form" onSubmit={handleReview}>
              <div className="form-group">
                <label htmlFor="senderAccountNumber">From account</label>
                <div className="input-wrapper">
                  <User size={18} />
                  <select
                    id="senderAccountNumber"
                    name="senderAccountNumber"
                    value={formData.senderAccountNumber}
                    onChange={handleChange}
                    disabled={accountsLoading || accounts.length === 0}
                    required
                  >
                    <option value="">{accountsLoading ? "Loading accounts..." : "Select your account"}</option>
                    {accounts.map((account) => (
                      <option key={account.id} value={account.accountNumber} disabled={account.status !== "ACTIVE"}>
                        {account.accountType} · {account.accountNumber} · {account.status}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="input-hint">
                  {senderAccount
                    ? `Available balance: ${formatCurrency(senderAccount.balance)}`
                    : "Only your active accounts can send transfers."}
                </span>
              </div>

              <div className="form-group">
                <label htmlFor="receiverAccountNumber">Receiver account number</label>
                <div className="input-wrapper">
                  <User size={18} />
                  <input
                    id="receiverAccountNumber"
                    name="receiverAccountNumber"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={10}
                    placeholder="10-digit account number"
                    value={formData.receiverAccountNumber}
                    onChange={handleChange}
                    required
                  />
                </div>
                {recipientLoading && <span className="input-hint">Looking up recipient...</span>}
                {recipientError && <span className="input-error">{recipientError}</span>}
                {recipient && (
                  <div className="recipient-preview">
                    <CheckCircle2 size={18} />
                    <div><strong>{recipient.holderName}</strong><span>{recipient.accountType} account · {recipient.status.toLowerCase()} · ending {recipient.accountNumber.slice(-4)}</span></div>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="amount">Transfer amount</label>
                <div className="input-wrapper">
                  <IndianRupee size={18} />
                  <input
                    id="amount"
                    name="amount"
                    type="number"
                    min="1"
                    max={senderAccount?.balance || undefined}
                    step="0.01"
                    placeholder="Enter amount"
                    value={formData.amount}
                    onChange={handleChange}
                    required
                  />
                </div>
                {senderAccount && amount > Number(senderAccount.balance) && (
                  <span className="input-error">Amount exceeds your available balance.</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="description">Description <span className="optional-label">(optional)</span></label>
                <div className="input-wrapper">
                  <input
                    id="description"
                    name="description"
                    type="text"
                    maxLength={255}
                    placeholder="What is this transfer for?"
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {amount > 0 && senderAccount && (
                <div className="transaction-summary">
                  <span>Remaining after transfer</span>
                  <strong>{formatCurrency(Math.max(0, remainingBalance))}</strong>
                </div>
              )}

              <button
                type="submit"
                className="transaction-submit"
                disabled={accountsLoading || accounts.length === 0 || recipientLoading}
              >
                Review transfer <Send size={17} />
              </button>
            </form>

            <div className="transaction-security">
              <ShieldCheck size={16} />
              <span>The transfer is committed only after your confirmation.</span>
            </div>
            <TransactionReceipt
              transaction={receipt?.transaction}
              title="Transfer"
              accountNumber={receipt?.transaction?.senderAccountNumber || senderLabel}
              receiverAccountNumber={receipt?.receiverAccountNumber}
              updatedBalance={receipt?.updatedBalance}
            />
          </div>
        </div>
      </main>

      {reviewOpen && (
        <div className="confirmation-backdrop" role="presentation">
          <section className="confirmation-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-transfer-title">
            <div className="confirmation-heading">
              <div className="transaction-card-icon"><ShieldCheck size={21} /></div>
              <div><span>FINAL REVIEW</span><h2 id="confirm-transfer-title">Confirm transfer</h2></div>
            </div>
            <dl className="confirmation-summary">
              <div><dt>From</dt><dd>{senderLabel}</dd></div>
              <div><dt>To</dt><dd>{recipient?.holderName} · {recipient?.accountNumber}</dd></div>
              <div><dt>Amount</dt><dd>{formatCurrency(amount)}</dd></div>
              <div><dt>Available after transfer</dt><dd>{formatCurrency(remainingBalance)}</dd></div>
              {formData.description.trim() && <div><dt>Description</dt><dd>{formData.description.trim()}</dd></div>}
            </dl>
            <p className="confirmation-warning">Please verify the account number and recipient name. This action cannot be undone.</p>
            <div className="confirmation-actions">
              <button type="button" className="confirmation-cancel" onClick={() => setReviewOpen(false)} disabled={loading}>Go back</button>
              <button type="button" className="transaction-submit" onClick={confirmTransfer} disabled={loading}>
                {loading ? "Processing..." : "Confirm and send"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default Transfer;
