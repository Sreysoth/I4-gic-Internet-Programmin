import { useState } from "react";
import { useNavigate } from "react-router";
import ProductModal from "../components/ProductModal";
import { getProductStockSummary } from "../utils/stock";

export default function ProductsPage({ products, setProducts, user }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");
  const [modalProduct, setModalProduct] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const navigate = useNavigate();

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  const filtered = products.filter((p) => {
    const { totalQty, hasOut, hasLow } = getProductStockSummary(p);
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.variants.some((v) => v.sku.toLowerCase().includes(q));
    const matchCat = category === "All" || p.category === category;

    let matchStock = true;
    if (stockFilter === "Low") matchStock = hasLow && totalQty > 0;
    if (stockFilter === "Out") matchStock = hasOut || totalQty === 0;

    return matchSearch && matchCat && matchStock;
  });

  const handleSaveProduct = (saved) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      if (exists) {
        return prev.map((p) => (p.id === saved.id ? saved : p));
      }
      return [...prev, saved];
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1>Products</h1>
        {user.role === "admin" && (
          <button
            type="button"
            className="btn-dark"
            onClick={() => setIsAddOpen(true)}
          >
            + Add product
          </button>
        )}
      </div>

      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by name, brand, or SKU"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "All" ? "All categories" : c}
            </option>
          ))}
        </select>
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
        >
          <option value="All">All stock</option>
          <option value="Low">Has low-stock variants</option>
          <option value="Out">Has out-of-stock variants</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="empty-state">No products found.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Brand</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const { totalQty, outCount, lowCount } =
                getProductStockSummary(p);
              const isAllOut = totalQty === 0;
              const hasAlerts = outCount > 0 || lowCount > 0;

              return (
                <tr key={p.id}>
                  <td>
                    <strong>{p.name}</strong>
                  </td>
                  <td>{p.category}</td>
                  <td>{p.brand}</td>
                  <td>${p.price.toFixed(2)}</td>
                  <td className={isAllOut || hasAlerts ? "text-danger" : ""}>
                    {totalQty}{" "}
                    {isAllOut
                      ? "(out)"
                      : hasAlerts
                      ? `(${outCount + lowCount} alert${
                          outCount + lowCount > 1 ? "s" : ""
                        })`
                      : ""}
                  </td>
                  <td>
                    <span
                      className={
                        p.status === "Active" ? "badge-ok" : "badge-muted"
                      }
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="action-cells">
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => navigate(`/products/${p.id}`)}
                    >
                      View
                    </button>
                    {user.role === "admin" && (
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => setModalProduct(p)}
                      >
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {isAddOpen && (
        <ProductModal
          onClose={() => setIsAddOpen(false)}
          onSave={handleSaveProduct}
        />
      )}

      {modalProduct && (
        <ProductModal
          initialProduct={modalProduct}
          onClose={() => setModalProduct(null)}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  );
}
