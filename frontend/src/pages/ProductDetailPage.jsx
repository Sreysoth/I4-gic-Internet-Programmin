import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  createStockMovementApi,
  createVariantApi,
  updateProductApi,
} from "../api/posApi";
import ProductModal from "../components/ProductModal";
import { getVariantStatus } from "../utils/stock";

export default function ProductDetailPage({
  products,
  user,
  categories,
  loading,
  onRefreshProducts,
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = products.find((item) => item.id === Number(id));
  const [editing, setEditing] = useState(false);
  const [newSize, setNewSize] = useState("");
  const [newColor, setNewColor] = useState("");
  const [newSku, setNewSku] = useState("");
  const [newQty, setNewQty] = useState("10");
  const [newMin, setNewMin] = useState("3");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (loading && !product) return <p>Loading product...</p>;
  if (!product) {
    return (
      <div>
        <p>Product not found.</p>
        <button type="button" className="btn-outline" onClick={() => navigate("/products")}>
          Back to products
        </button>
      </div>
    );
  }

  const isAdmin = user.role === "admin";
  const sizes = [...new Set(product.variants.map((variant) => variant.size))];
  const colors = [...new Set(product.variants.map((variant) => variant.color))];

  const saveChanges = async (payload) => {
    await updateProductApi(product.id, payload);
    await onRefreshProducts();
  };

  const toggleStatus = async () => {
    setSaving(true);
    setError("");
    try {
      await saveChanges({ status: product.status === "Active" ? "Inactive" : "Active" });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update product status.");
    } finally {
      setSaving(false);
    }
  };

  const adjustStock = async (variant, movementType, quantity) => {
    setSaving(true);
    setError("");
    try {
      await createStockMovementApi(variant.id, {
        movement_type: movementType,
        quantity,
        reason: movementType === "in" ? "Manual restock" : "Manual adjustment",
      });
      await onRefreshProducts();
    } catch (requestError) {
      setError(
        Object.values(requestError.response?.data?.errors || {}).flat()[0] ||
          requestError.response?.data?.message ||
          "Could not update inventory."
      );
    } finally {
      setSaving(false);
    }
  };

  const addVariant = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await createVariantApi(product.id, {
        size: newSize.trim(),
        color: newColor.trim(),
        sku: newSku.trim(),
        quantity: Number(newQty),
        min_stock: Number(newMin),
      });
      await onRefreshProducts();
      setNewSize("");
      setNewColor("");
      setNewSku("");
      setNewQty("10");
      setNewMin("3");
    } catch (requestError) {
      setError(
        Object.values(requestError.response?.data?.errors || {}).flat()[0] ||
          requestError.response?.data?.message ||
          "Could not add variant."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <button type="button" className="btn-text" onClick={() => navigate("/products")}>
        &lt; Back to products
      </button>
      <div className="detail-header">
        <h1>{product.name}</h1>
        {isAdmin && (
          <div className="action-cells">
            <button type="button" className="btn-outline" onClick={() => setEditing(true)}>
              Edit details
            </button>
            <button type="button" className="btn-outline" onClick={toggleStatus} disabled={saving}>
              {product.status === "Active" ? "Deactivate" : "Activate"}
            </button>
          </div>
        )}
      </div>
      {error && <p className="error-text" role="alert">{error}</p>}
      <div className="detail-grid">
        <div className="info-card">
          <div className="img-placeholder large">{product.category}</div>
          <div className="row-between border-b"><span className="muted">Category</span><strong>{product.category}</strong></div>
          <div className="row-between border-b"><span className="muted">Brand</span><strong>{product.brand || "—"}</strong></div>
          <div className="row-between border-b"><span className="muted">Season</span><strong>{product.season}</strong></div>
          <div className="row-between border-b"><span className="muted">Price</span><strong>${product.price.toFixed(2)}</strong></div>
          <div className="row-between"><span className="muted">Status</span><strong>{product.status}</strong></div>
        </div>
        <div>
          <h3>Stock by size and color</h3>
          {product.variants.length === 0 ? (
            <p className="empty-state">This product has no variants yet.</p>
          ) : (
            <div className="table-scroll">
              <table className="matrix-table">
                <thead>
                  <tr><th>Size</th>{colors.map((color) => <th key={color}>{color}</th>)}<th>Total</th></tr>
                </thead>
                <tbody>
                  {sizes.map((size) => {
                    let rowTotal = 0;
                    return (
                      <tr key={size}>
                        <td><strong>{size}</strong></td>
                        {colors.map((color) => {
                          const variant = product.variants.find((item) => item.size === size && item.color === color);
                          if (!variant) return <td key={color}>—</td>;
                          rowTotal += variant.qty;
                          const variantStatus = getVariantStatus(variant);
                          return (
                            <td key={color} className={variantStatus !== "ok" ? "cell-alert" : ""}>
                              <div className="cell-qty">{variant.qty}</div>
                              <div className="cell-sku">{variant.sku}</div>
                              {variantStatus !== "ok" && <div className="cell-badge">{variantStatus.toUpperCase()}</div>}
                              {isAdmin && (
                                <div className="matrix-controls">
                                  <button type="button" onClick={() => adjustStock(variant, "out", 1)} disabled={saving || variant.qty === 0}>-1</button>
                                  <button type="button" onClick={() => adjustStock(variant, "in", 5)} disabled={saving}>+5</button>
                                </div>
                              )}
                            </td>
                          );
                        })}
                        <td><strong>{rowTotal}</strong></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {isAdmin && (
            <form className="info-card add-variant-form" onSubmit={addVariant}>
              <h3>Add variant</h3>
              <div className="form-grid-3">
                <div className="form-group"><label htmlFor="new-size">Size</label><input id="new-size" value={newSize} onChange={(event) => setNewSize(event.target.value)} required /></div>
                <div className="form-group"><label htmlFor="new-color">Color</label><input id="new-color" value={newColor} onChange={(event) => setNewColor(event.target.value)} required /></div>
                <div className="form-group"><label htmlFor="new-sku">SKU</label><input id="new-sku" value={newSku} onChange={(event) => setNewSku(event.target.value)} required /></div>
              </div>
              <div className="form-grid-3">
                <div className="form-group"><label htmlFor="new-quantity">Initial quantity</label><input id="new-quantity" type="number" min="0" value={newQty} onChange={(event) => setNewQty(event.target.value)} required /></div>
                <div className="form-group"><label htmlFor="new-min-stock">Low-stock alert</label><input id="new-min-stock" type="number" min="0" value={newMin} onChange={(event) => setNewMin(event.target.value)} required /></div>
                <div className="form-group"><button type="submit" className="btn-dark" disabled={saving}>{saving ? "Saving..." : "Add variant"}</button></div>
              </div>
            </form>
          )}
        </div>
      </div>
      {editing && (
        <ProductModal
          initialProduct={product}
          categories={categories}
          onClose={() => setEditing(false)}
          onSave={saveChanges}
        />
      )}
    </div>
  );
}
