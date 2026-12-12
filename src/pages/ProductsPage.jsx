import { useState } from "react";
import { useNavigate } from "react-router";

export default function ProductsPage({ products, setProducts, user }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");
  const navigate = useNavigate();

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  const getProductStockInfo = (product) => {
    const totalQty = product.variants.reduce((sum, v) => sum + v.qty, 0);
    const hasOut = product.variants.some((v) => v.qty === 0);
    const hasLow = product.variants.some((v) => v.qty > 0 && v.qty <= v.min);
    return { totalQty, hasOut, hasLow };
  };

  const filtered = products.filter((p) => {
    const { totalQty, hasOut, hasLow } = getProductStockInfo(p);
    const q = search.toLowerCase();
    const matchSearch =
      p.name.toLowerCase().includes(q) ||
      p.variants.some((v) => v.sku.toLowerCase().includes(q));
    const matchCat = category === "All" || p.category === category;

    let matchStock = true;
    if (stockFilter === "Low") matchStock = hasLow || totalQty <= 10;
    if (stockFilter === "Out") matchStock = hasOut || totalQty === 0;

    return matchSearch && matchCat && matchStock;
  });

  const handleAddSampleProduct = () => {
    const name = prompt("Enter new product name:");
    if (!name) return;
    const price = Number(prompt("Enter price ($):", "20")) || 20;
    const newProd = {
      id: Date.now(),
      name,
      category: "Shirts",
      brand: "Urban",
      season: "Summer",
      price,
      status: "Active",
      variants: [
        { id: Date.now() + 1, sku: `NEW-M-BLK`, size: "M", color: "Black", qty: 10, min: 3 },
      ],
    };
    setProducts([...products, newProd]);
  };

  return (
    <div>
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by name or SKU"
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
        <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
          <option value="All">All stock</option>
          <option value="Low">Low stock</option>
          <option value="Out">Out of stock</option>
        </select>

        {user.role === "admin" && (
          <button className="btn-dark" onClick={handleAddSampleProduct}>
            + Add product (admin only)
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="empty-state">No products found</p>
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
              const { totalQty } = getProductStockInfo(p);
              const isOut = totalQty === 0;
              const isLow = totalQty > 0 && totalQty <= 10;

              return (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.category}</td>
                  <td>{p.brand}</td>
                  <td>${p.price.toFixed(2)}</td>
                  <td className={isOut || isLow ? "text-danger" : ""}>
                    {totalQty} {isOut ? "(out)" : isLow ? "(low)" : ""}
                  </td>
                  <td>{p.status}</td>
                  <td className="action-cells">
                    <button className="btn-outline" onClick={() => navigate(`/products/${p.id}`)}>
                      View
                    </button>
                    {user.role === "admin" && (
                      <button
                        className="btn-outline"
                        onClick={() => {
                          const newPrice = prompt(`Update price for ${p.name}:`, p.price);
                          if (newPrice) {
                            setProducts(
                              products.map((item) =>
                                item.id === p.id ? { ...item, price: Number(newPrice) } : item
                              )
                            );
                          }
                        }}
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
    </div>
  );
}