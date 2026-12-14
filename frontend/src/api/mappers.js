export function mapProduct(product) {
  return {
    ...product,
    category: product.category?.name || "Uncategorized",
    category_id: product.category_id,
    brand: product.brand || "",
    season: product.season || "All Season",
    price: Number(product.price),
    variants: (product.variants || []).map((variant) => ({
      ...variant,
      qty: Number(variant.quantity),
      min: Number(variant.min_stock),
    })),
  };
}

export function mapSale(sale) {
  const payment = sale.payments?.[0];

  return {
    ...sale,
    id: sale.receipt_number,
    createdAt: sale.created_at,
    cashier: sale.user?.name || "Staff",
    subtotal: Number(sale.subtotal),
    discount: Number(sale.discount),
    total: Number(sale.total),
    paymentMethod: payment?.method || "Unknown",
    amountReceived: Number(payment?.amount ?? sale.total),
    change: Number(payment?.change_given || 0),
    items: (sale.items || []).map((item) => {
      const variant = item.variant;

      return {
        variantId: variant?.id ?? item.product_variant_id,
        name: variant?.product?.name || "Product",
        sku: variant?.sku || "",
        size: variant?.size || "",
        color: variant?.color || "",
        price: Number(item.unit_price),
        qty: Number(item.quantity),
      };
    }),
  };
}

export function saleFromCheckout(response) {
  const sale = mapSale(response.sale);

  return {
    ...sale,
    change: Number(response.change_given || 0),
  };
}
