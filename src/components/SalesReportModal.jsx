function formatShortDate(iso) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function SalesReportModal({
  sales,
  rangeLabel,
  cashierLabel = "All",
  paymentLabel = "All",
  printedBy = "Admin",
  printedAt,
  onClose,
}) {
  if (!sales) return null;

  const totalTransactions = sales.length;
  const totalItemsSold = sales.reduce(
    (sum, sale) => sum + sale.items.reduce((s, item) => s + item.qty, 0),
    0
  );
  const totalSalesAmount = sales.reduce((sum, sale) => sum + sale.total, 0);
  const printedDate = formatShortDate(printedAt);

  return (
    <div className="modal-backdrop">
      <div className="modal-box report-modal-box print-area">
        <button
          type="button"
          className="modal-close no-print"
          onClick={onClose}
        >
          X
        </button>

        <div className="report-sheet">
          <div className="report-header">
            <div>
              <h2>Clothes Shop POS</h2>
              <p className="muted">Phnom Penh, Cambodia</p>
            </div>
            <div className="report-header-right">
              <strong>Sales history report</strong>
              <p className="muted">{rangeLabel}</p>
            </div>
          </div>

          <div className="report-divider" />

          <div className="report-meta">
            <span>
              Cashier: {cashierLabel} · Payment: {paymentLabel}
            </span>
            <span>
              Printed: {printedDate} by {printedBy}
            </span>
          </div>

          <table className="report-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Date</th>
                <th>Cashier</th>
                <th className="num-col">Items</th>
                <th>Payment</th>
                <th className="num-col">Total</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => {
                const itemCount = sale.items.reduce((s, i) => s + i.qty, 0);
                return (
                  <tr key={sale.id}>
                    <td>{sale.id}</td>
                    <td>{formatShortDate(sale.createdAt)}</td>
                    <td>{sale.cashier}</td>
                    <td className="num-col">{itemCount}</td>
                    <td>{sale.paymentMethod}</td>
                    <td className="num-col">${sale.total.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="report-summary-wrap">
            <div className="report-summary">
              <div className="row-between">
                <span>Transactions</span>
                <span>{totalTransactions}</span>
              </div>
              <div className="row-between">
                <span>Items sold</span>
                <span>{totalItemsSold}</span>
              </div>
              <div className="report-summary-total row-between">
                <strong>Total sales</strong>
                <strong>${totalSalesAmount.toFixed(2)}</strong>
              </div>
            </div>
          </div>

          <div className="report-signatures">
            <div className="signature-line">
              <span>Prepared by</span>
            </div>
            <div className="signature-line">
              <span>Approved by</span>
            </div>
          </div>

          <div className="report-footer">
            <span>Clothes Shop POS</span>
            <span>Page 1 of 1</span>
          </div>
        </div>

        <div className="modal-actions no-print">
          <button type="button" className="btn-outline" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn-dark"
            onClick={() => window.print()}
          >
            Print Report
          </button>
        </div>
      </div>
    </div>
  );
}
