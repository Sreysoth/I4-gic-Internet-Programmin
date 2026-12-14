import { useState } from "react";

export default function ProductModal({ initialProduct, onClose, onSave }) {
  const isEdit = Boolean(initialProduct);

  const [name, setName] = useState(initialProduct?.name || "");
  const [category, setCategory] = useState(initialProduct?.category || "Shirts");
  const [brand, setBrand] = useState(initialProduct?.brand || "");
  const [season, setSeason] = useState(initialProduct?.season || "All Season");
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ""
  );
  const [status, setStatus] = useState(initialProduct?.status || "Active");

  // Initial variant fields when adding a new product
  const [size, setSize] = useState("M");
  const [color, setColor] = useState("Black");
  const [sku, setSku] = useState("");
  const [qty, setQty] = useState("10");
  const [min, setMin] = useState("3");

  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanCategory = category.trim();
    const cleanBrand = brand.trim() || "Generic";
    const parsedPrice = Number(price);

    if (!cleanName) {
      setError("Product name is required.");
      return;
    }
    if (!cleanCategory) {
      setError("Category is required.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Enter a valid price greater than 0.");
      return;
    }

    if (isEdit) {
      onSave({
        ...initialProduct,
        name: cleanName,
        category: cleanCategory,
        brand: cleanBrand,
        season: season.trim() || "All Season",
        price: parsedPrice,
        status,
      });
      onClose();
      return;
    }

    const cleanSize = size.trim() || "M";
    const cleanColor = color.trim() || "Black";
    const parsedQty = Math.max(0, Math.floor(Number(qty) || 0));
    const parsedMin = Math.max(0, Math.floor(Number(min) || 0));
    const generatedSku =
      sku.trim() ||
      `${cleanName.slice(0, 2).toUpperCase()}-${cleanSize.toUpperCase()}-${cleanColor
        .slice(0, 3)
        .toUpperCase()}-${Date.now().toString().slice(-3)}`;

    onSave({
      id: Date.now(),
      name: cleanName,
      category: cleanCategory,
      brand: cleanBrand,
      season: season.trim() || "All Season",
      price: parsedPrice,
      status,
      variants: [
        {
          id: Date.now() + 1,
          sku: generatedSku,
          size: cleanSize,
          color: cleanColor,
          qty: parsedQty,
          min: parsedMin,
        },
      ],
    });
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <button type="button" className="modal-close" onClick={onClose}>
          X
        </button>

        <h2>{isEdit ? "Edit Product" : "Add New Product"}</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Product Name</label>
            <input
              type="text"
              value={name}
              placeholder="e.g. Linen Shirt"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label>Category</label>
              <input
                type="text"
                value={category}
                placeholder="Shirts, Pants..."
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Brand</label>
              <input
                type="text"
                value={brand}
                placeholder="Urban"
                onChange={(e) => setBrand(e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label>Season</label>
              <select value={season} onChange={(e) => setSeason(e.target.value)}>
                <option value="All Season">All Season</option>
                <option value="Summer">Summer</option>
                <option value="Winter">Winter</option>
              </select>
            </div>
            <div className="form-group">
              <label>Price ($)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={price}
                placeholder="25.00"
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {!isEdit && (
            <div className="variant-init-box">
              <p className="muted" style={{ marginBottom: 8 }}>
                Initial variant (you can add more sizes/colors on the product
                detail page)
              </p>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Size</label>
                  <input
                    type="text"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Color</label>
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-grid-3">
                <div className="form-group">
                  <label>SKU (optional)</label>
                  <input
                    type="text"
                    value={sku}
                    placeholder="Auto"
                    onChange={(e) => setSku(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Qty</label>
                  <input
                    type="number"
                    min="0"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Min Alert</label>
                  <input
                    type="number"
                    min="0"
                    value={min}
                    onChange={(e) => setMin(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {error && <p className="error-text">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-dark">
              {isEdit ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
