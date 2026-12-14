import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { createProductApi, updateProductApi } from "../api/posApi";
import ProductModal from "../components/ProductModal";

export default function ProductsPage({
  products,
  user,
  categories,
  loading,
  onRefreshProducts,
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [editingProduct, setEditingProduct] = useState(null);
  const [addingProduct, setAddingProduct] = useState(false);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.variants.some((variant) => variant.sku.toLowerCase().includes(query));
      const matchesCategory =
        category === "All" || String(product.category_id || "") === category;
      const matchesStatus = status === "All" || product.status === status;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, category, status]);

  const saveProduct = async (payload) => {
    if (editingProduct) {
      await updateProductApi(editingProduct.id, payload);
    } else {
      await createProductApi(payload);
    }
    await onRefreshProducts();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Products</h1>
        {user.role === "admin" && (
          <button type="button" className="btn-dark" onClick={() => setAddingProduct(true)}>
            + Add product
          </button>
        )}
      </div>
      <div className="filter-bar">
        <input
          type="search"
          placeholder="Search name, brand, or SKU"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="All">All categories</option>
          {categories.map((item) => (
            <option key={item.id} value={String(item.id)}>{item.name}</option>
          ))}
        </select>
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>
      {loading ? (
        <p>Loading products...</p>
      ) : filtered.length === 0 ? (
        <p className="empty-state">No products match your filters.</p>
      ) : (
        <div className="table-scroll">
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
              {filtered.map((product) => {
                const stock = product.variants.reduce((total, variant) => total + variant.qty, 0);
                return (
                  <tr key={product.id}>
                    <td><strong>{product.name}</strong></td>
                    <td>{product.category}</td>
                    <td>{product.brand || "—"}</td>
                    <td>${product.price.toFixed(2)}</td>
                    <td>{stock}</td>
                    <td>{product.status}</td>
                    <td className="action-cells">
                      <button type="button" className="btn-outline" onClick={() => navigate(`/products/${product.id}`)}>
                        View
                      </button>
                      {user.role === "admin" && (
                        <button type="button" className="btn-outline" onClick={() => setEditingProduct(product)}>
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {(addingProduct || editingProduct) && (
        <ProductModal
          initialProduct={editingProduct}
          categories={categories}
          onClose={() => {
            setAddingProduct(false);
            setEditingProduct(null);
          }}
          onSave={saveProduct}
        />
      )}
    </div>
  );
}
