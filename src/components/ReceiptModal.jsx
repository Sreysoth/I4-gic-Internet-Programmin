export default function ReceiptModal({ sale, onClose }) {
  if (!sale) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-box receipt-box print-area">
        <button type="button" className="modal-close no-print" onClick={onClose}>
          X
        </button>

        <div className="receipt-header">
          <h2>Clothes Shop POS</h2>
          <p className="muted">Receipt #{sale.id}</p>
          <p className="muted">
            {new Date(sale.createdAt).toLocaleString()} · Cashier: {sale.cashier}
          </p>
        </div>

        <table className="receipt-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((item) => (
              <tr key={item.variantId}>
                <td>
                  <strong>{item.name}</strong>
                  <div className="muted">
                    {item.size} / {item.color} (${item.price.toFixed(2)})
                  </div>
                </td>
                <td>{item.qty}</td>
                <td>${(item.price * item.qty).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="totals-box">
          <div className="row-between">
            <span>Subtotal</span>
            <span>${sale.subtotal.toFixed(2)}</span>
          </div>
          <div className="row-between">
            <span>Discount</span>
            <span>-${sale.discount.toFixed(2)}</span>
          </div>
          <div className="row-between total-line">
            <strong>Total</strong>
            <strong>${sale.total.toFixed(2)}</strong>
          </div>
          <div className="row-between">
            <span>Payment</span>
            <span>{sale.paymentMethod}</span>
          </div>
          {sale.paymentMethod === "Cash" && (
            <>
              <div className="row-between">
                <span>Received</span>
                <span>${sale.amountReceived.toFixed(2)}</span>
              </div>
              <div className="row-between">
                <span>Change</span>
                <strong>${sale.change.toFixed(2)}</strong>
              </div>
            </>
          )}
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn-outline"
            onClick={() => window.print()}
          >
            Print
          </button>
          <button type="button" className="btn-dark" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
