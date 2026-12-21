import { Download, ReceiptText } from "lucide-react";

export default function TransactionReceipt({
  transaction,
  title,
  accountNumber,
  updatedBalance,
  receiverAccountNumber,
}) {
  if (!transaction) {
    return null;
  }

  return (
    <section className="receipt-card">
      <div className="receipt-print-area">
        <div className="receipt-heading">
          <div className="receipt-brand-mark"><ReceiptText size={20} /></div>
          <div>
            <span>BANKFLOW</span>
            <h2>{title} receipt</h2>
          </div>
        </div>
        <p className="receipt-success">Transaction completed successfully</p>
        <dl className="receipt-details">
          <div>
            <dt>Reference</dt>
            <dd>{transaction.transactionReference}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{formatDate(transaction.transactionDate)}</dd>
          </div>
          <div>
            <dt>Account</dt>
            <dd>{accountNumber}</dd>
          </div>
          {receiverAccountNumber && (
            <div>
              <dt>Recipient account</dt>
              <dd>{receiverAccountNumber}</dd>
            </div>
          )}
          <div>
            <dt>Amount</dt>
            <dd>{formatCurrency(transaction.amount)}</dd>
          </div>
          <div>
            <dt>Updated available balance</dt>
            <dd>{formatCurrency(updatedBalance)}</dd>
          </div>
        </dl>
        <p className="receipt-disclaimer">
          Keep this receipt for your records. This is a BankFlow application transaction record.
        </p>
      </div>
      <button
        type="button"
        className="receipt-print-button no-print"
        onClick={() => window.print()}
      >
        <Download size={16} />
        Save receipt as PDF
      </button>
    </section>
  );
}

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value) {
  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
