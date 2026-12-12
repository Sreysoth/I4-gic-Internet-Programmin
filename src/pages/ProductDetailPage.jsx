import { useParams, useNavigate } from "react-router";

export default function ProductDetailPage({ products, setProducts, user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = products.find((p) => p.id === Number(id));

  if (!product) return <p>Product not found.</p>;

  const sizes = [...new Set(product.variants.map((v) => v.size))];
  const colors = [...new Set(product.variants.map((v) => v.color))];

  const toggleStatus = () => {
    const nextStatus = product.status === "Active" ? "Inactive" : "Active";
    setProducts(
      products.map((p) => (p.id === product.id ? { ...p, status: nextStatus } : p))
    );
  };

  return (
    <div>
      <button className="btn-text" onClick={() => navigate("/products")}>
        &lt; Back to products
      </button>

      <div className="detail-header">
        <h1>{product.name}</h1>
        {user.role === "admin" && (
          <div className="action-cells">
            <button className="btn-outline" onClick={toggleStatus}>
              {product.status === "Active" ? "Deactivate" : "Activate"}
            </button>
          </div>
        )}
      </div>

      <div className="detail-grid">
        {/* Left Card: Product Info */}
        <div className="info-card">
          <div className="img-placeholder large">Img</div>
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

        {/* Right Card: Size x Color Matrix */}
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
                    <td><strong>{size}</strong></td>
                    {colors.map((color) => {
                      const variant = product.variants.find(
                        (v) => v.size === size && v.color === color
                      );
                      if (!variant) return <td key={color}>-</td>;

                      rowTotal += variant.qty;
                      const isOut = variant.qty === 0;
                      const isLow = variant.qty > 0 && variant.qty <= variant.min;

                      return (
                        <td
                          key={color}
                          className={isOut || isLow ? "cell-alert" : ""}
                        >
                          <div className="cell-qty">{variant.qty}</div>
                          <div className="cell-sku">{variant.sku}</div>
                          {isOut && <div className="cell-badge">OUT</div>}
                          {isLow && <div className="cell-badge">LOW</div>}
                        </td>
                      );
                    })}
                    <td><strong>{rowTotal}</strong></td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p className="legend">
            <span className="legend-box"></span> = at or below the minimum level
          </p>
        </div>
      </div>
    </div>
  );
}