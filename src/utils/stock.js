export function getVariantStatus(variant) {
  if (variant.qty === 0) return "out";
  if (variant.qty <= variant.min) return "low";
  return "ok";
}

export function getProductStockSummary(product) {
  let totalQty = 0;
  let outCount = 0;
  let lowCount = 0;

  for (const v of product.variants) {
    totalQty += v.qty;
    const status = getVariantStatus(v);
    if (status === "out") outCount += 1;
    else if (status === "low") lowCount += 1;
  }

  return {
    totalQty,
    outCount,
    lowCount,
    hasOut: outCount > 0,
    hasLow: lowCount > 0,
  };
}

export function getLowStockVariants(products) {
  const rows = [];
  for (const product of products) {
    for (const v of product.variants) {
      const status = getVariantStatus(v);
      if (status !== "ok") {
        rows.push({
          ...v,
          productId: product.id,
          productName: product.name,
          category: product.category,
          alertStatus: status === "out" ? "Out" : "Low",
        });
      }
    }
  }
  return rows;
}
