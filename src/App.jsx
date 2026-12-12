import { useState } from "react";
import { Routes, Route, Navigate } from "react-router";
import { initialProducts } from "./data/mockData";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import POSPage from "./pages/POSPage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import LowStockPage from "./pages/LowStockPage";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState([]);

  const handleCompleteSale = (soldItems) => {
    setProducts((prevProducts) =>
      prevProducts.map((product) => ({
        ...product,
        variants: product.variants.map((variant) => {
          const sold = soldItems.find((item) => item.variantId === variant.id);
          return sold ? { ...variant, qty: Math.max(0, variant.qty - sold.qty) } : variant;
        }),
      }))
    );
  };

  return (
    <Routes>
        <Route
          path="/login"
          element={<LoginPage onLogin={(userData) => setUser(userData)} />}
        />

        <Route
          path="/"
          element={
            user ? (
              <Layout user={user} onLogout={() => setUser(null)} />
            ) : (
              <Navigate to="/login" />
            )
          }
        >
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
          <Route index element={<Navigate to="/pos" />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}