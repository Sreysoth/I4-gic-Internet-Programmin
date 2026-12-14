import { useState } from "react";

export default function ProductModal({
  initialProduct,
  categories,
  onClose,
  onSave,
}) {
  const [name, setName] = useState(initialProduct?.name || "");
  const [categoryId, setCategoryId] = useState(
    String(initialProduct?.category_id || categories[0]?.id || "")
  );
  const [brand, setBrand] = useState(initialProduct?.brand || "");
  const [season, setSeason] = useState(initialProduct?.season || "All Season");
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ""
  );
  const [status, setStatus] = useState(initialProduct?.status || "Active");
  const [size, setSize] = useState("M");
  const [color, setColor] = useState("Black");
  const [sku, setSku] = useState("");
  const [quantity, setQuantity] = useState("10");
  const [minStock, setMinStock] = useState("3");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isEdit = Boolean(initialProduct);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const parsedPrice = Number(price);
    if (!name.trim()) {
      setError("Product name is required.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError("Enter a valid, non-negative price.");
      return;
    }
    if (!isEdit && (!size.trim() || !color.trim())) {
      setError("Variant size and color are required.");
      return;
    }

    const variantSize = size.trim();
    const variantColor = color.trim();
    const generatedSku = sku.trim() || [
      name.trim().slice(0, 3),
      variantSize,
      variantColor.slice(0, 3),
      Date.now().toString(36).slice(-5),
    ].join("-").toUpperCase();

    setSaving(true);
    setError("");
    try {
      await onSave({
        name: name.trim(),
        category_id: categoryId ? Number(categoryId) : null,
        brand: brand.trim() || null,
        season: season.trim() || null,
        price: parsedPrice,
        status,
        ...(!isEdit && {
          variants: [
            {
              size: variantSize,
              color: variantColor,
              sku: generatedSku,
              quantity: Number(quantity),
              min_stock: Number(minStock),
            },
          ],
        }),
      });
      onClose();
    } catch (saveError) {
      setError(
        saveError.response?.data?.message ||
          Object.values(saveError.response?.data?.errors || {}).flat()[0] ||
          "Could not save product. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          X
        </button>
        <h2 id="product-modal-title">{isEdit ? "Edit Product" : "Add Product"}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="product-name">Product name</label>
            <input id="product-name" value={name} onChange={(event) => setName(event.target.value)} required />
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="product-category">Category</label>
              <select
                id="product-category"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
              >
                <option value="">Uncategorized</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="product-brand">Brand</label>
              <input id="product-brand" value={brand} onChange={(event) => setBrand(event.target.value)} />
            </div>
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="product-season">Season</label>
              <select id="product-season" value={season} onChange={(event) => setSeason(event.target.value)}>
                <option>All Season</option>
                <option>Summer</option>
                <option>Winter</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="product-price">Price ($)</label>
              <input
                id="product-price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="product-status">Status</label>
            <select id="product-status" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
          {!isEdit && (
            <div className="variant-init-box">
              <p className="muted">Initial inventory variant</p>
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="variant-size">Size</label>
                  <input id="variant-size" value={size} onChange={(event) => setSize(event.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="variant-color">Color</label>
                  <input id="variant-color" value={color} onChange={(event) => setColor(event.target.value)} required />
                </div>
              </div>
              <div className="form-grid-3">
                <div className="form-group">
                  <label htmlFor="variant-sku">SKU</label>
                  <input id="variant-sku" value={sku} onChange={(event) => setSku(event.target.value)} placeholder="Generated if blank" />
                </div>
                <div className="form-group">
                  <label htmlFor="variant-quantity">Quantity</label>
                  <input id="variant-quantity" type="number" min="0" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="variant-min-stock">Low-stock alert</label>
                  <input id="variant-min-stock" type="number" min="0" step="1" value={minStock} onChange={(event) => setMinStock(event.target.value)} required />
                </div>
              </div>
            </div>
          )}
          {error && <p className="error-text" role="alert">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="btn-outline" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-dark" disabled={saving}>
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
