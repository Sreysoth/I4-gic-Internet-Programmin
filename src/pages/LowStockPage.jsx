import { useState } from "react";
import { useNavigate } from "react-router";

export default function LowStockPage({ products }) {
  const [category, setCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState("Low + Out");
  const navigate = useNavigate();

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  const alertRows = [];
  products.forEach((product) => {
    product.variants.forEach((v) => {
      const isOut = v.qty === 0;
      const isLow = v.qty > 0 && v.qty <= v.min;
      if (isOut || isLow) {
        alertRows.push({
          ...v,
          productId: product.id,
          productName: product.name,
          category: product.category,
          alertStatus: isOut ? "Out" : "Low",
        });
      }
    });
  });

  const filtered = alertRows.filter((row) => {
    const matchCat = category === "All" || row.category === category;
    const matchStatus =
      statusFilter === "Low + Out" ||
      (statusFilter === "Out" && row.alertStatus === "Out") ||
      (statusFilter === "Low" && row.alertStatus === "Low");
    return matchCat && matchStatus;
  });

  return (
    <div>
      <h1>Low-Stock Alerts</h1>

      <div className="alert-header">
        <div className="alert-banner">
          {filtered.length} variants need restocking
        </div>

        <div className="action-cells">
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All categories" : c}
              </option>
            ))}
          </select>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="Low + Out">Low + Out</option>
            <option value="Out">Out only</option>
            <option value="Low">Low only</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="empty-state">All stock levels are fine.</p>
      ) : (
        <table className="data-table clickable-rows">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Size</th>
              <th>Color</th>
              <th>Qty</th>
              <th>Min</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id} onClick={() => navigate(`/products/${row.productId}`)}>
                <td><strong>{row.productName}</strong></td>
                <td>{row.sku}</td>
                <td>{row.size}</td>
                <td>{row.color}</td>
                <td className="text-danger"><strong>{row.qty}</strong></td>
                <td>{row.min}</td>
                <td>
                  <span className={row.alertStatus === "Out" ? "badge-out" : "badge-low"}>
                    {row.alertStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}