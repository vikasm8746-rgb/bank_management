import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Download, History, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function Transactions() {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountNumber, setSelectedAccountNumber] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/accounts")
      .then(({ data }) => {
        if (active) {
          setAccounts(data);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Could not load your accounts."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const accountsToLoad = selectedAccountNumber
      ? accounts.filter(
          (account) => account.accountNumber === selectedAccountNumber
        )
      : accounts;

    Promise.all(
      accountsToLoad.map((account) =>
        api.get(`/transactions/${encodeURIComponent(account.accountNumber)}`)
      )
    )
      .then((responses) => {
        if (active) {
          const uniqueTransactions = new Map();
          responses.forEach(({ data }) => {
            data.forEach((transaction) =>
              uniqueTransactions.set(transaction.id, transaction)
            );
          });
          setTransactions(
            [...uniqueTransactions.values()].sort(
              (left, right) =>
                new Date(right.transactionDate) - new Date(left.transactionDate)
            )
          );
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Could not load transaction history."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [accounts, selectedAccountNumber]);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions.filter((transaction) => {
      const type = getTransactionKind(transaction, selectedAccountNumber, accounts);
      const date = toDateKey(transaction.transactionDate);
      const searchable = [
        transaction.transactionReference,
        transaction.description,
        transaction.senderAccountNumber,
        transaction.receiverAccountNumber,
        type,
      ].filter(Boolean).join(" ").toLowerCase();

      return (
        (!query || searchable.includes(query)) &&
        (!typeFilter || type === typeFilter) &&
        (!fromDate || date >= fromDate) &&
        (!toDate || date <= toDate)
      );
    });
  }, [accounts, fromDate, search, selectedAccountNumber, toDate, transactions, typeFilter]);

  const groupedTransactions = useMemo(() => {
    const groups = new Map();
    filteredTransactions.forEach((transaction) => {
      const key = toDateKey(transaction.transactionDate);
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key).push(transaction);
    });
    return [...groups.entries()];
  }, [filteredTransactions]);

  return (
    <div className="statement-page">
      <header className="transaction-header no-print">
        <Link to="/dashboard" className="transaction-back">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>
        <Link to="/" className="transaction-brand">
          <div className="brand-icon"><History size={19} /></div>
          <span className="brand-name">BankFlow</span>
        </Link>
      </header>

      <main className="statement-main">
        <div className="statement-toolbar no-print">
          <div>
            <span className="account-label">ACCOUNT ACTIVITY</span>
            <h1>Transaction history</h1>
            <p>Search, filter, and print a statement for your account activity.</p>
          </div>
          <button
            type="button"
            className="statement-print-button"
            onClick={() => window.print()}
            disabled={!filteredTransactions.length}
          >
            <Download size={17} />
            Download PDF
          </button>
        </div>

        <section className="statement-print-area">
          <div className="statement-print-heading">
            <div>
              <span className="account-label">BANKFLOW</span>
              <h2>Transaction statement</h2>
            </div>
            <span>Generated {new Date().toLocaleDateString("en-IN")}</span>
          </div>

          <div className="statement-filters no-print">
            <label>
              Account
              <select
                value={selectedAccountNumber}
                onChange={(event) => {
                  setLoading(true);
                  setSelectedAccountNumber(event.target.value);
                }}
              >
                <option value="">All accounts</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.accountNumber}>
                    {account.accountType} · {account.accountNumber}
                  </option>
                ))}
              </select>
            </label>
            <label className="statement-search">
              Search
              <span>
                <Search size={16} />
                <input
                  type="search"
                  placeholder="Description, reference, account..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </span>
            </label>
            <label>
              Type
              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
              >
                <option value="">All types</option>
                <option value="DEPOSIT">Deposit</option>
                <option value="WITHDRAW">Withdrawal</option>
                <option value="TRANSFER_SENT">Transfer sent</option>
                <option value="TRANSFER_RECEIVED">Transfer received</option>
              </select>
            </label>
            <label>
              From
              <input
                type="date"
                value={fromDate}
                onChange={(event) => setFromDate(event.target.value)}
              />
            </label>
            <label>
              To
              <input
                type="date"
                value={toDate}
                onChange={(event) => setToDate(event.target.value)}
              />
            </label>
          </div>

          {error && <p className="statement-error" role="alert">{error}</p>}
          {loading ? (
            <p className="statement-empty">Loading transaction history...</p>
          ) : !accounts.length ? (
            <p className="statement-empty">
              No bank account is linked to your profile yet. <Link to="/account">Open an account</Link>.
            </p>
          ) : !groupedTransactions.length ? (
            <p className="statement-empty">No transactions match these filters.</p>
          ) : (
            <div className="statement-groups">
              {groupedTransactions.map(([date, items]) => (
                <section className="statement-day" key={date}>
                  <h3>{formatGroupDate(date)}</h3>
                  {items.map((transaction) => {
                    const kind = getTransactionKind(
                      transaction,
                      selectedAccountNumber,
                      accounts
                    );
                    const incoming =
                      kind === "DEPOSIT" || kind === "TRANSFER_RECEIVED";
                    return (
                      <article className="statement-row" key={transaction.id}>
                        <div className={`statement-transaction-icon ${incoming ? "incoming" : "outgoing"}`}>
                          {incoming ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                        </div>
                        <div className="statement-transaction-info">
                          <strong>{formatKind(kind)}</strong>
                          <span>{transaction.description || transaction.transactionReference}</span>
                          <small>Ref: {transaction.transactionReference}</small>
                        </div>
                        <time>{formatTime(transaction.transactionDate)}</time>
                        <strong className={incoming ? "statement-positive" : "statement-negative"}>
                          {incoming ? "+" : "-"}{formatCurrency(transaction.amount)}
                        </strong>
                      </article>
                    );
                  })}
                </section>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function getTransactionKind(transaction, selectedAccountNumber, accounts) {
  if (transaction.transactionType === "DEPOSIT") {
    return "DEPOSIT";
  }
  if (transaction.transactionType === "WITHDRAW") {
    return "WITHDRAW";
  }
  const ownAccountNumbers = selectedAccountNumber
    ? new Set([selectedAccountNumber])
    : new Set(accounts.map((account) => account.accountNumber));
  return ownAccountNumbers.has(transaction.receiverAccountNumber)
    ? "TRANSFER_RECEIVED"
    : "TRANSFER_SENT";
}

function formatKind(kind) {
  return {
    DEPOSIT: "Deposit",
    WITHDRAW: "Withdrawal",
    TRANSFER_SENT: "Transfer sent",
    TRANSFER_RECEIVED: "Transfer received",
  }[kind];
}

function toDateKey(value) {
  const date = new Date(value);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function formatGroupDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default Transactions;
