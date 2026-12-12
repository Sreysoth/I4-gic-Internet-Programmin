import { useState } from "react";
import VariantPicker from "../components/VariantPicker";

export default function POSPage({ products, cart, setCart, onCompleteSale }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [amountReceived, setAmountReceived] = useState("");

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  const filteredProducts = products.filter((p) => {
    if (p.status !== "Active") return false;
    const matchCategory = category === "All" || p.category === category;
    const q = search.toLowerCase();
    const matchText =
      p.name.toLowerCase().includes(q) ||
      p.variants.some(
        (v) =>
          v.sku.toLowerCase().includes(q) ||
          v.size.toLowerCase().includes(q) ||
          v.color.toLowerCase().includes(q)
      );
    return matchCategory && matchText;
  });

  const addToCart = (product, variant, qty) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.variantId === variant.id);
      if (existing) {
        return prev.map((item) =>
          item.variantId === variant.id
            ? { ...item, qty: Math.min(variant.qty, item.qty + qty) }
            : item
        );
      }
      return [
        ...prev,
        {
          variantId: variant.id,
          productId: product.id,
          name: product.name,
          size: variant.size,
          color: variant.color,
          price: product.price,
          maxStock: variant.qty,
          qty,
        },
      ];
    });
  };

  const updateCartQty = (variantId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.variantId === variantId
            ? { ...item, qty: Math.min(item.maxStock, item.qty + delta) }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeCartItem = (variantId) => {
    setCart((prev) => prev.filter((item) => item.variantId !== variantId));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = Math.max(0, subtotal - Number(discount || 0));
  const received = Number(amountReceived || 0);
  const change = paymentMethod === "Cash" ? Math.max(0, received - total) : 0;

  const handlePay = () => {
    if (cart.length === 0) return alert("Cart is empty!");
    if (paymentMethod === "Cash" && received < total) {
      return alert("Amount received is less than total!");
    }
    onCompleteSale(cart);
    alert(`Sale completed! Total: $${total.toFixed(2)} | Change: $${change.toFixed(2)}`);
    setCart([]);
    setDiscount(0);
    setAmountReceived("");
  };

  return (
    <div className="pos-layout">
      {/* Left: Search & Product Grid */}
      <div className="pos-left">
        <div className="filter-bar">
          <input
            type="text"
            placeholder="Search by name, SKU, size, color"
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
        </div>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="product-card"
              onClick={() => setSelectedProduct(product)}
            >
              <div className="img-placeholder">Img</div>
              <h3>{product.name}</h3>
              <p className="price">${product.price.toFixed(2)}</p>
              <small className="muted">Click: choose size and color</small>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Cart & Payment */}
      <div className="cart-panel">
        <h3>Cart ({cart.reduce((sum, i) => sum + i.qty, 0)} items)</h3>

        <div className="cart-items">
          {cart.length === 0 && <p className="muted">No items in cart</p>}
          {cart.map((item) => (
            <div key={item.variantId} className="cart-row">
              <div>
                <strong>{item.name}</strong>
                <div className="muted">{item.size} / {item.color}</div>
                <div className="qty-control small">
                  <button onClick={() => updateCartQty(item.variantId, -1)}>-</button>
                  <span>{item.qty}</span>
                  <button onClick={() => updateCartQty(item.variantId, 1)}>+</button>
                </div>
              </div>
              <div className="cart-row-right">
                <strong>${(item.price * item.qty).toFixed(2)}</strong>
                <button className="btn-text" onClick={() => removeCartItem(item.variantId)}>x</button>
              </div>
            </div>
          ))}
        </div>

        <div className="totals-box">
          <div className="row-between">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="row-between">
            <span>Discount</span>
            <input
              type="number"
              min="0"
              className="small-input"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
            />
          </div>
          <div className="row-between total-line">
            <strong>Total</strong>
            <strong>${total.toFixed(2)}</strong>
          </div>
        </div>

        <div className="payment-box">
          <label>Payment method</label>
          <div className="radio-group">
            {["Cash", "Card", "QR"].map((method) => (
              <label key={method}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === method}
                  onChange={() => setPaymentMethod(method)}
                />
                {method}
              </label>
            ))}
          </div>

          {paymentMethod === "Cash" && (
            <>
              <label>Amount received</label>
              <input
                type="number"
                placeholder="$ 0.00"
                value={amountReceived}
                onChange={(e) => setAmountReceived(e.target.value)}
              />
              <div className="row-between">
                <span>Change</span>
                <strong>${change.toFixed(2)}</strong>
              </div>
            </>
          )}

          <button className="btn-dark full-width" onClick={handlePay}>
            Pay
          </button>
          <button className="btn-outline full-width" onClick={() => setCart([])}>
            Clear cart
          </button>
        </div>
      </div>

      {selectedProduct && (
        <VariantPicker
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAdd={addToCart}
        />
      )}
    </div>
  );
}