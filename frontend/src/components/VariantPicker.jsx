import { useState } from "react";

export default function VariantPicker({ product, onClose, onAdd }) {
  const colors = [...new Set(product.variants.map((v) => v.color))];
  const [selectedColor, setSelectedColor] = useState(colors[0] || "");
  const variantsForColor = product.variants.filter((v) => v.color === selectedColor);

  const firstAvailable = variantsForColor.find((v) => v.qty > 0);
  const [selectedVariantId, setSelectedVariantId] = useState(firstAvailable?.id || null);
  const [qty, setQty] = useState(1);

  const activeVariant = product.variants.find((v) => v.id === selectedVariantId);

  const handleColorChange = (color) => {
    setSelectedColor(color);
    const available = product.variants.find((v) => v.color === color && v.qty > 0);
    setSelectedVariantId(available ? available.id : null);
    setQty(1);
  };

  const handleConfirm = () => {
    if (!activeVariant || activeVariant.qty === 0) return;
    onAdd(product, activeVariant, qty);
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}>X</button>

        <div className="modal-header">
          <div className="img-placeholder">Img</div>
          <div>
            <h2>{product.name}</h2>
            <p className="price">${product.price.toFixed(2)}</p>
            <p className="muted">Category: {product.category}</p>
          </div>
        </div>

        <div className="picker-section">
          <label>Color</label>
          <div className="pill-group">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                className={selectedColor === color ? "pill active" : "pill"}
                onClick={() => handleColorChange(color)}
              >
                {color}
              </button>
            ))}
          </div>
        </div>

        <div className="picker-section">
          <label>Size</label>
          <div className="size-grid">
            {variantsForColor.map((v) => {
              const outOfStock = v.qty === 0;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={outOfStock}
                  className={`size-box ${selectedVariantId === v.id ? "active" : ""} ${outOfStock ? "disabled" : ""}`}
                  onClick={() => {
                    setSelectedVariantId(v.id);
                    setQty(1);
                  }}
                >
                  <strong>{v.size}</strong>
                  <span>{outOfStock ? "Out of stock" : `${v.qty} left`}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="picker-section">
          <label>Quantity</label>
          <div className="qty-control">
            <button type="button" onClick={() => setQty(Math.max(1, qty - 1))}>-</button>
            <span>{qty}</span>
            <button
              type="button"
              onClick={() => activeVariant && setQty(Math.min(activeVariant.qty, qty + 1))}
            >
              +
            </button>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button
            type="button"
            className="btn-dark"
            disabled={!activeVariant}
            onClick={handleConfirm}
          >
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
}