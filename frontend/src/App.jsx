import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router";
import { initialProducts } from "./data/mockData";
import { loadStored, saveStored } from "./utils/storage";
import { getLowStockVariants } from "./utils/stock";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import POSPage from "./pages/POSPage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import LowStockPage from "./pages/LowStockPage";
import SalesPage from "./pages/SalesPage";
import "./App.css";

const STORAGE_KEYS = {
  user: "pos_user",
  products: "pos_products",
  sales: "pos_sales",
};

function RequireAdmin({ user, children }) {
  if (user?.role !== "admin") {
    return <Navigate to="/pos" replace />;
  }
  return children;
}

export default function App() {
  const [user, setUser] = useState(() => loadStored(STORAGE_KEYS.user, null));
  const [products, setProducts] = useState(() =>
    loadStored(STORAGE_KEYS.products, initialProducts)
  );
  const [sales, setSales] = useState(() => loadStored(STORAGE_KEYS.sales, []));
  const [cart, setCart] = useState([]);

  useEffect(() => {
    saveStored(STORAGE_KEYS.user, user);
  }, [user]);

  useEffect(() => {
    saveStored(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    saveStored(STORAGE_KEYS.sales, sales);
  }, [sales]);

  const handleLogout = () => {
    setUser(null);
    setCart([]);
  };

  const handleCompleteSale = (saleDetails) => {
    const soldItems = saleDetails.items;
    setProducts((prevProducts) =>
      prevProducts.map((product) => ({
        ...product,
        variants: product.variants.map((variant) => {
          const sold = soldItems.find((item) => item.variantId === variant.id);
          return sold
            ? { ...variant, qty: Math.max(0, variant.qty - sold.qty) }
            : variant;
        }),
      }))
    );

    const newSale = {
      id: `INV-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      cashier: user?.name || "Staff",
      ...saleDetails,
    };

    setSales((prev) => [newSale, ...prev]);
    return newSale;
  };

  const lowStockCount = getLowStockVariants(products).length;
  const defaultRoute = user?.role === "admin" ? "/dashboard" : "/pos";

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to={defaultRoute} replace />
          ) : (
            <LoginPage onLogin={(userData) => setUser(userData)} />
          )
        }
      />

      <Route
        path="/"
        element={
          user ? (
            <Layout
              user={user}
              onLogout={handleLogout}
              lowStockCount={lowStockCount}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route
          path="dashboard"
          element={
            <RequireAdmin user={user}>
              <DashboardPage products={products} sales={sales} />
            </RequireAdmin>
          }
        />
        <Route
          path="pos"
          element={
            <POSPage
              products={products}
              cart={cart}
              setCart={setCart}
              onCompleteSale={handleCompleteSale}
            />
          }
        />
        <Route
          path="products"
          element={
            <ProductsPage
              products={products}
              setProducts={setProducts}
              user={user}
            />
          }
        />
        <Route
          path="products/:id"
          element={
            <ProductDetailPage
              products={products}
              setProducts={setProducts}
              user={user}
            />
          }
        />
        <Route
          path="low-stock"
          element={<LowStockPage products={products} />}
        />
        <Route path="sales" element={<SalesPage sales={sales} user={user} />} />
        <Route index element={<Navigate to={defaultRoute} replace />} />
      </Route>

      <Route path="*" element={<Navigate to={user ? defaultRoute : "/login"} replace />} />
    </Routes>
  );
}
