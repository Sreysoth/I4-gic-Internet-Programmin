import { useState } from "react";
import { useNavigate } from "react-router";

export default function LowStockPage({
  lowStockItems,
  loading,
  onRefreshLowStock,
}) {
  const navigate = useNavigate();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await onRefreshLowStock();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Low-Stock Alerts ({lowStockItems.length})</h1>
        <button type="button" className="btn-outline" onClick={refresh} disabled={refreshing || loading}>
          {refreshing || loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>
      {loading ? (
        <p>Loading stock alerts...</p>
      ) : lowStockItems.length === 0 ? (
        <p className="empty-state">No low-stock or out-of-stock variants.</p>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>SKU</th>
                <th>Size</th>
                <th>Color</th>
                <th>Qty</th>
                <th>Minimum</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {lowStockItems.map((row) => (
                <tr
                  key={row.id}
                  className="clickable-row"
                  onClick={() => navigate(`/products/${row.product_id}`)}
                >
                  <td>{row.product_name}</td>
                  <td>{row.category_name || "—"}</td>
                  <td>{row.sku}</td>
                  <td>{row.size}</td>
                  <td>{row.color}</td>
                  <td>{row.quantity}</td>
                  <td>{row.min_stock}</td>
                  <td><span className={row.alert_status === "Out" ? "badge-out" : "badge-low"}>{row.alert_status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
