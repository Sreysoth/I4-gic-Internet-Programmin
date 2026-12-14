import { useNavigate } from "react-router";
import { getLowStockVariants, getProductStockSummary } from "../utils/stock";

export default function DashboardPage({ products, sales }) {
  const navigate = useNavigate();

  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
  const activeProducts = products.filter((p) => p.status === "Active").length;
  const totalUnits = products.reduce(
    (sum, p) => sum + getProductStockSummary(p).totalQty,
    0
  );
  const lowStockRows = getLowStockVariants(products);

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <button
          type="button"
          className="btn-dark"
          onClick={() => navigate("/pos")}
        >
          Open POS
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="muted">Total Revenue</span>
          <strong>${totalRevenue.toFixed(2)}</strong>
        </div>
        <div className="kpi-card">
          <span className="muted">Completed Sales</span>
          <strong>{sales.length}</strong>
        </div>
        <div className="kpi-card">
          <span className="muted">Active Products</span>
          <strong>
            {activeProducts} / {products.length}
          </strong>
        </div>
        <div
          className={`kpi-card ${lowStockRows.length > 0 ? "kpi-alert" : ""}`}
          style={{ cursor: "pointer" }}
          onClick={() => navigate("/low-stock")}
        >
          <span className="muted">Stock Alerts ({totalUnits} units total)</span>
          <strong>{lowStockRows.length} variants</strong>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="info-card">
          <div className="row-between" style={{ marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>Recent Sales</h3>
            <button
              type="button"
              className="btn-text"
              onClick={() => navigate("/sales")}
            >
              View all
            </button>
          </div>
          {sales.length === 0 ? (
            <p className="muted">No sales recorded yet.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Receipt</th>
                  <th>Payment</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {sales.slice(0, 5).map((sale) => (
                  <tr key={sale.id}>
                    <td>
                      <strong>{sale.id}</strong>
                    </td>
                    <td>{sale.paymentMethod}</td>
                    <td>${sale.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="info-card">
          <div className="row-between" style={{ marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>Needs Restocking</h3>
            <button
              type="button"
              className="btn-text"
              onClick={() => navigate("/low-stock")}
            >
              View all
            </button>
          </div>
          {lowStockRows.length === 0 ? (
            <p className="muted">All variants are sufficiently stocked.</p>
          ) : (
            <table className="data-table clickable-rows">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Variant</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {lowStockRows.slice(0, 5).map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => navigate(`/products/${row.productId}`)}
                  >
                    <td>
                      <strong>{row.productName}</strong>
                    </td>
                    <td>
                      {row.size} / {row.color}
                    </td>
                    <td className="text-danger">
                      <strong>{row.qty}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
