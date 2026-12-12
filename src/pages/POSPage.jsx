import { useState } from "react";
import VariantPicker from "../components/VariantPicker";
import ReceiptModal from "../components/ReceiptModal";
import { getProductStockSummary } from "../utils/stock";

export default function POSPage({ products, cart, setCart, onCompleteSale }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [discount, setDiscount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [amountReceived, setAmountReceived] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [lastSale, setLastSale] = useState(null);

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  const filteredProducts = products.filter((p) => {
    if (p.status !== "Active") return false;
    const matchCategory = category === "All" || p.category === category;
    const q = search.trim().toLowerCase();
    const matchText =
      !q ||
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
    setCheckoutError("");
    setCart((prev) => {
      const existing = prev.find((item) => item.variantId === variant.id);
      if (existing) {
        return prev.map((item) =>
          item.variantId === variant.id
            ? {
                ...item,
                maxStock: variant.qty,
                qty: Math.min(variant.qty, item.qty + qty),
              }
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
    setCheckoutError("");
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
    setCheckoutError("");
    setCart((prev) => prev.filter((item) => item.variantId !== variantId));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const parsedDiscount = Math.max(0, Number(discount) || 0);
  const appliedDiscount = Math.min(subtotal, parsedDiscount);
  const total = Math.max(0, subtotal - appliedDiscount);
  const received = Math.max(0, Number(amountReceived) || 0);
  const change = paymentMethod === "Cash" ? Math.max(0, received - total) : 0;

  const handlePay = () => {
    if (cart.length === 0) {
      setCheckoutError("Cart is empty.");
      return;
    }
    if (parsedDiscount > subtotal) {
      setCheckoutError("Discount cannot exceed subtotal.");
      return;
    }
    if (paymentMethod === "Cash" && received < total) {
      setCheckoutError("Amount received is less than total.");
      return;
    }

    setCheckoutError("");
    const completed = onCompleteSale({
      items: cart,
      subtotal,
      discount: appliedDiscount,
      total,
      paymentMethod,
      amountReceived: paymentMethod === "Cash" ? received : total,
      change,
    });

    setLastSale(completed);
    setCart([]);
    setDiscount("");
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

        {filteredProducts.length === 0 ? (
          <p className="empty-state">No active products match your filter.</p>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => {
              const { totalQty } = getProductStockSummary(product);
              const isOut = totalQty === 0;

              return (
                <div
                  key={product.id}
                  className={`product-card ${isOut ? "out-of-stock" : ""}`}
                  onClick={() => !isOut && setSelectedProduct(product)}
                >
                  <div className="img-placeholder">
                    <span>{product.category}</span>
                  </div>
                  <h3>{product.name}</h3>
                  <p className="price">${product.price.toFixed(2)}</p>
                  <small className={isOut ? "text-danger" : "muted"}>
                    {isOut
                      ? "Out of stock"
                      : `${totalQty} in stock · Choose variant`}
                  </small>
                </div>
              );
            })}
          </div>
        )}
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
                <div className="muted">
                  {item.size} / {item.color}
                </div>
                <div className="qty-control small">
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.variantId, -1)}
                  >
                    -
                  </button>
                  <span>{item.qty}</span>
                  <button
                    type="button"
                    disabled={item.qty >= item.maxStock}
                    onClick={() => updateCartQty(item.variantId, 1)}
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="cart-row-right">
                <strong>${(item.price * item.qty).toFixed(2)}</strong>
                <button
                  type="button"
                  className="btn-text"
                  onClick={() => removeCartItem(item.variantId)}
                >
                  Remove
                </button>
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
            <span>Discount ($)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              className="small-input"
              value={discount}
              onChange={(e) => {
                setCheckoutError("");
                setDiscount(e.target.value);
              }}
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
                  onChange={() => {
                    setCheckoutError("");
                    setPaymentMethod(method);
                  }}
                />{" "}
                {method}
              </label>
            ))}
          </div>

          {paymentMethod === "Cash" && (
            <div className="cash-section">
              <div className="row-between">
                <label htmlFor="amount-received">Amount received</label>
                {total > 0 && (
                  <button
                    type="button"
                    className="btn-text"
                    onClick={() => {
                      setCheckoutError("");
                      setAmountReceived(total.toFixed(2));
                    }}
                  >
                    Exact (${total.toFixed(2)})
                  </button>
                )}
              </div>
              <input
                id="amount-received"
                type="number"
                min="0"
                step="0.01"
                placeholder="$ 0.00"
                className="full-width"
                value={amountReceived}
                onChange={(e) => {
                  setCheckoutError("");
                  setAmountReceived(e.target.value);
                }}
              />
              <div className="row-between">
                <span>Change</span>
                <strong>${change.toFixed(2)}</strong>
              </div>
            </div>
          )}

          {checkoutError && <p className="error-text">{checkoutError}</p>}

          <button
            type="button"
            className="btn-dark full-width"
            onClick={handlePay}
          >
            Complete Sale
          </button>
          <button
            type="button"
            className="btn-outline full-width"
            onClick={() => {
              setCart([]);
              setDiscount("");
              setAmountReceived("");
              setCheckoutError("");
            }}
          >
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

      {lastSale && (
        <ReceiptModal sale={lastSale} onClose={() => setLastSale(null)} />
      )}
    </div>
  );
}
