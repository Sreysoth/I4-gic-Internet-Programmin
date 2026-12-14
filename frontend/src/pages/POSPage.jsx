import { useMemo, useState } from "react";
import { createSaleApi } from "../api/posApi";
import { saleFromCheckout } from "../api/mappers";
import ReceiptModal from "../components/ReceiptModal";
import VariantPicker from "../components/VariantPicker";
import { getProductStockSummary } from "../utils/stock";

function getErrorMessage(error) {
  return (
    Object.values(error.response?.data?.errors || {}).flat()[0] ||
    error.response?.data?.message ||
    "Could not complete the sale."
  );
}

export default function POSPage({
  products,
  cart,
  setCart,
  loading,
  loadError,
  onSaleCompleted,
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [amountReceived, setAmountReceived] = useState("");
  const [discount, setDiscount] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [paying, setPaying] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const categories = useMemo(
    () => ["All", ...new Set(products.map((product) => product.category))],
    [products]
  );
  const query = search.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    if (product.status !== "Active") return false;
    if (category !== "All" && product.category !== category) return false;
    return (
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.brand.toLowerCase().includes(query) ||
      product.variants.some(
        (variant) =>
          variant.sku.toLowerCase().includes(query) ||
          variant.size.toLowerCase().includes(query) ||
          variant.color.toLowerCase().includes(query)
      )
    );
  });

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const parsedDiscount = Number(discount || 0);
  const total = Math.max(0, subtotal - (Number.isFinite(parsedDiscount) ? parsedDiscount : 0));
  const received = amountReceived === "" ? null : Number(amountReceived);
  const change = paymentMethod === "Cash" && received !== null
    ? Math.max(0, received - total)
    : 0;

  const addToCart = (product, variant, quantity) => {
    setErrorMessage("");
    setReceipt(null);
    setCart((items) => {
      const current = items.find((item) => item.variant_id === variant.id);
      if (current) {
        return items.map((item) =>
          item.variant_id === variant.id
            ? {
                ...item,
                maxQty: variant.qty,
                qty: Math.min(variant.qty, item.qty + quantity),
              }
            : item
        );
      }

      return [
        ...items,
        {
          variant_id: variant.id,
          product_name: product.name,
          sku: variant.sku,
          size: variant.size,
          color: variant.color,
          price: product.price,
          maxQty: variant.qty,
          qty: quantity,
        },
      ];
    });
  };

  const changeQuantity = (variantId, delta) => {
    setCart((items) =>
      items
        .map((item) =>
          item.variant_id === variantId
            ? { ...item, qty: Math.min(item.maxQty, item.qty + delta) }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handlePay = async () => {
    setErrorMessage("");
    if (cart.length === 0) {
      setErrorMessage("Add at least one item before checkout.");
      return;
    }
    if (!Number.isFinite(parsedDiscount) || parsedDiscount < 0 || parsedDiscount > subtotal) {
      setErrorMessage("Discount must be between zero and the subtotal.");
      return;
    }
    if (paymentMethod === "Cash" && (received === null || !Number.isFinite(received) || received < total)) {
      setErrorMessage("Enter an amount received that is at least the total.");
      return;
    }

    setPaying(true);
    try {
      const { data } = await createSaleApi({
        items: cart.map((item) => ({ variant_id: item.variant_id, qty: item.qty })),
        discount: parsedDiscount,
        payment_method: paymentMethod,
        ...(paymentMethod === "Cash" && { amount_received: received }),
      });
      setReceipt(saleFromCheckout(data));
      setCart([]);
      setAmountReceived("");
      setDiscount("");
      await onSaleCompleted();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setPaying(false);
    }
  };

  if (loading && products.length === 0) return <p>Loading products...</p>;
  if (loadError && products.length === 0) return <p className="empty-state">Products are unavailable until the API connection is restored.</p>;

  return (
    <div className="pos-layout">
      <section className="pos-left">
        <div className="filter-bar">
          <input
            type="search"
            placeholder="Search name, brand, SKU, size, or color"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => <option key={item} value={item}>{item === "All" ? "All categories" : item}</option>)}
          </select>
        </div>
        {filteredProducts.length === 0 ? (
          <p className="empty-state">No active products match your search.</p>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => {
              const { totalQty } = getProductStockSummary(product);
              return (
                <button
                  type="button"
                  key={product.id}
                  className={`product-card ${totalQty === 0 ? "out-of-stock" : ""}`}
                  disabled={totalQty === 0}
                  onClick={() => setSelectedProduct(product)}
                >
                  <span className="img-placeholder">{product.category}</span>
                  <strong>{product.name}</strong>
                  <span className="price">${product.price.toFixed(2)}</span>
                  <small className="muted">{totalQty} in stock · Choose variant</small>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <aside className="cart-panel">
        <h2>Cart ({cart.reduce((sum, item) => sum + item.qty, 0)} items)</h2>
        <div className="cart-items">
          {cart.length === 0 && <p className="muted">No items in cart.</p>}
          {cart.map((item) => (
            <div className="cart-row" key={item.variant_id}>
              <div>
                <strong>{item.product_name}</strong>
                <div className="muted">{item.size} / {item.color}</div>
                <div className="qty-control">
                  <button type="button" onClick={() => changeQuantity(item.variant_id, -1)} aria-label={`Remove one ${item.product_name}`}>−</button>
                  <span>{item.qty}</span>
                  <button type="button" disabled={item.qty >= item.maxQty} onClick={() => changeQuantity(item.variant_id, 1)} aria-label={`Add one ${item.product_name}`}>+</button>
                </div>
              </div>
              <strong>${(item.price * item.qty).toFixed(2)}</strong>
            </div>
          ))}
        </div>
        <div className="cart-summary">
          <div className="row-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
          <label className="row-between" htmlFor="sale-discount">
            Discount ($)
            <input id="sale-discount" type="number" min="0" max={subtotal} step="0.01" value={discount} onChange={(event) => setDiscount(event.target.value)} />
          </label>
          <div className="row-between total-line"><strong>Total</strong><strong>${total.toFixed(2)}</strong></div>
          <label htmlFor="payment-method">Payment method</label>
          <select id="payment-method" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
            <option>Cash</option><option>Card</option><option>QR</option>
          </select>
          {paymentMethod === "Cash" && (
            <>
              <label htmlFor="amount-received">Amount received</label>
              <input id="amount-received" type="number" min="0" step="0.01" value={amountReceived} onChange={(event) => setAmountReceived(event.target.value)} />
              <div className="row-between"><span>Change</span><strong>${change.toFixed(2)}</strong></div>
            </>
          )}
          {errorMessage && <p className="error-text" role="alert">{errorMessage}</p>}
          <button type="button" className="btn-dark full-width" disabled={paying || cart.length === 0} onClick={handlePay}>
            {paying ? "Processing..." : "Complete sale"}
          </button>
          <button type="button" className="btn-outline full-width" disabled={paying || cart.length === 0} onClick={() => { setCart([]); setDiscount(""); setAmountReceived(""); setErrorMessage(""); }}>
            Clear cart
          </button>
        </div>
      </aside>
      {selectedProduct && (
        <VariantPicker
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAdd={addToCart}
        />
      )}
      {receipt && <ReceiptModal sale={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
