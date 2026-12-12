import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import ProductModal from "../components/ProductModal";
import { getVariantStatus } from "../utils/stock";

export default function ProductDetailPage({ products, setProducts, user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = products.find((p) => p.id === Number(id));

  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [newSize, setNewSize] = useState("");
  const [newColor, setNewColor] = useState("");
  const [newSku, setNewSku] = useState("");
  const [newQty, setNewQty] = useState("10");
  const [newMin, setNewMin] = useState("3");
  const [variantError, setVariantError] = useState("");

  if (!product) {
    return (
      <div>
        <p>Product not found.</p>
        <button
          type="button"
          className="btn-outline"
          onClick={() => navigate("/products")}
        >
          Back to products
        </button>
      </div>
    );
  }

  const isAdmin = user.role === "admin";
  const sizes = [...new Set(product.variants.map((v) => v.size))];
  const colors = [...new Set(product.variants.map((v) => v.color))];

  const updateProduct = (updater) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? updater(p) : p))
    );
  };

  const toggleStatus = () => {
    const nextStatus = product.status === "Active" ? "Inactive" : "Active";
    updateProduct((p) => ({ ...p, status: nextStatus }));
  };

  const adjustVariantQty = (variantId, delta) => {
    updateProduct((p) => ({
      ...p,
      variants: p.variants.map((v) =>
        v.id === variantId ? { ...v, qty: Math.max(0, v.qty + delta) } : v
      ),
    }));
  };

  const handleAddVariant = (e) => {
    e.preventDefault();
    const cleanSize = newSize.trim();
    const cleanColor = newColor.trim();
    const cleanSku = newSku.trim();

    if (!cleanSize || !cleanColor || !cleanSku) {
      setVariantError("Size, color, and SKU are required.");
      return;
    }

    const duplicate = product.variants.some(
      (v) =>
        v.sku.toLowerCase() === cleanSku.toLowerCase() ||
        (v.size.toLowerCase() === cleanSize.toLowerCase() &&
          v.color.toLowerCase() === cleanColor.toLowerCase())
    );
    if (duplicate) {
      setVariantError("Variant with that SKU or size/color already exists.");
      return;
    }

    setVariantError("");
    updateProduct((p) => ({
      ...p,
      variants: [
        ...p.variants,
        {
          id: Date.now(),
          sku: cleanSku,
          size: cleanSize,
          color: cleanColor,
          qty: Math.max(0, Math.floor(Number(newQty) || 0)),
          min: Math.max(0, Math.floor(Number(newMin) || 0)),
        },
      ],
    }));

    setNewSize("");
    setNewColor("");
    setNewSku("");
    setNewQty("10");
    setNewMin("3");
  };

  return (
    <div>
      <button
        type="button"
        className="btn-text"
        onClick={() => navigate("/products")}
      >
        &lt; Back to products
      </button>

      <div className="detail-header">
        <h1>{product.name}</h1>
        {isAdmin && (
          <div className="action-cells">
            <button
              type="button"
              className="btn-outline"
              onClick={() => setIsEditingProduct(true)}
            >
              Edit Details
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={toggleStatus}
            >
              {product.status === "Active" ? "Deactivate" : "Activate"}
            </button>
          </div>
        )}
      </div>

      <div className="detail-grid">
        {/* Left Card: Product Info */}
        <div className="info-card">
          <div className="img-placeholder large">{product.category}</div>
          <div className="row-between border-b">
            <span className="muted">Category</span>
            <strong>{product.category}</strong>
          </div>
          <div className="row-between border-b">
            <span className="muted">Brand</span>
            <strong>{product.brand}</strong>
          </div>
          <div className="row-between border-b">
            <span className="muted">Season</span>
            <strong>{product.season}</strong>
          </div>
          <div className="row-between border-b">
            <span className="muted">Price</span>
            <strong>${product.price.toFixed(2)}</strong>
          </div>
          <div className="row-between">
            <span className="muted">Status</span>
            <strong>{product.status}</strong>
          </div>
        </div>

        {/* Right Card: Size x Color Matrix + Restock */}
        <div>
          <h3>Stock by size and color</h3>
          <table className="matrix-table">
            <thead>
              <tr>
                <th>Size</th>
                {colors.map((c) => (
                  <th key={c}>{c}</th>
                ))}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {sizes.map((size) => {
                let rowTotal = 0;
                return (
                  <tr key={size}>
                    <td>
                      <strong>{size}</strong>
                    </td>
                    {colors.map((color) => {
                      const variant = product.variants.find(
                        (v) => v.size === size && v.color === color
                      );
                      if (!variant) return <td key={color}>-</td>;

                      rowTotal += variant.qty;
                      const status = getVariantStatus(variant);

                      return (
                        <td
                          key={color}
                          className={status !== "ok" ? "cell-alert" : ""}
                        >
                          <div className="cell-qty">{variant.qty}</div>
                          <div className="cell-sku">{variant.sku}</div>
                          {status === "out" && (
                            <div className="cell-badge">OUT</div>
                          )}
                          {status === "low" && (
                            <div className="cell-badge">LOW</div>
                          )}
                          {isAdmin && (
                            <div className="matrix-controls">
                              <button
                                type="button"
                                onClick={() => adjustVariantQty(variant.id, -1)}
                                disabled={variant.qty === 0}
                              >
                                -1
                              </button>
                              <button
                                type="button"
                                onClick={() => adjustVariantQty(variant.id, 5)}
                              >
                                +5
                              </button>
                            </div>
                          )}
                        </td>
                      );
                    })}
                    <td>
                      <strong>{rowTotal}</strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p className="legend">
            <span className="legend-box"></span> = at or below the minimum
            level
          </p>

          {isAdmin && (
            <form className="info-card add-variant-form" onSubmit={handleAddVariant}>
              <h3 style={{ marginTop: 0 }}>Add New Variant</h3>
              <div className="form-grid-3">
                <div className="form-group">
                  <label>Size</label>
                  <input
                    type="text"
                    placeholder="e.g. XL"
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Color</label>
                  <input
                    type="text"
                    placeholder="e.g. Black"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>SKU</label>
                  <input
                    type="text"
                    placeholder="e.g. TS-XL-BLK"
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-grid-3" style={{ alignItems: "end" }}>
                <div className="form-group">
                  <label>Initial Qty</label>
                  <input
                    type="number"
                    min="0"
                    value={newQty}
                    onChange={(e) => setNewQty(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Min Alert</label>
                  <input
                    type="number"
                    min="0"
                    value={newMin}
                    onChange={(e) => setNewMin(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <button type="submit" className="btn-dark">
                    + Add Variant
                  </button>
                </div>
              </div>
              {variantError && <p className="error-text">{variantError}</p>}
            </form>
          )}
        </div>
      </div>

      {isEditingProduct && (
        <ProductModal
          initialProduct={product}
          onClose={() => setIsEditingProduct(false)}
          onSave={(updated) => updateProduct(() => updated)}
        />
      )}
    </div>
  );
}
