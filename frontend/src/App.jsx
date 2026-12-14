import { useCallback, useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router";
import {
  fetchCategories,
  fetchCurrentUser,
  fetchLowStock,
  fetchProducts,
  fetchSales,
  logoutApi,
} from "./api/posApi";
import { mapProduct, mapSale } from "./api/mappers";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import POSPage from "./pages/POSPage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import LowStockPage from "./pages/LowStockPage";
import DashboardPage from "./pages/DashboardPage";
import SalesPage from "./pages/SalesPage";
import "./App.css";

function getStoredUser() {
  try {
    const saved = localStorage.getItem("pos_user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    localStorage.removeItem("pos_user");
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(getStoredUser);
  const [products, setProducts] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [sales, setSales] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(Boolean(user));
  const [loadError, setLoadError] = useState("");
  const userId = user?.id;

  const loadStoreData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [productsResponse, lowStockResponse, salesResponse, categoriesResponse] =
        await Promise.all([
          fetchProducts(),
          fetchLowStock(),
          fetchSales(),
          fetchCategories(),
        ]);
      setProducts(productsResponse.data.map(mapProduct));
      setLowStockItems(lowStockResponse.data);
      setSales(salesResponse.data.map(mapSale));
      setCategories(categoriesResponse.data);
      return true;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      setLoadError(`Could not load store data: ${message}`);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const clearSession = () => {
      setUser(null);
      setProducts([]);
      setLowStockItems([]);
      setSales([]);
      setCart([]);
    };

    window.addEventListener("pos:unauthorized", clearSession);
    return () => window.removeEventListener("pos:unauthorized", clearSession);
  }, []);

  useEffect(() => {
    if (!userId) return undefined;

    let active = true;
    const initializeSession = async () => {
      try {
        const { data } = await fetchCurrentUser();
        if (!active) return;
        setUser(data);
        localStorage.setItem("pos_user", JSON.stringify(data));
        await loadStoreData();
      } catch (error) {
        if (active && error.response?.status !== 401) {
          setLoadError(
            `Could not verify your session: ${error.response?.data?.message || error.message}`
          );
        }
      }
    };

    initializeSession();
    return () => {
      active = false;
    };
  }, [userId, loadStoreData]);

  const handleLoginSuccess = (authData) => {
    localStorage.setItem("pos_token", authData.token);
    localStorage.setItem("pos_user", JSON.stringify(authData.user));
    setLoadError("");
    setUser(authData.user);
  };

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch (error) {
      if (error.response?.status !== 401) {
        setLoadError(
          `Signed out locally, but the server could not revoke the token: ${error.message}`
        );
      }
    } finally {
      localStorage.removeItem("pos_token");
      localStorage.removeItem("pos_user");
      setUser(null);
      setCart([]);
      setProducts([]);
      setLowStockItems([]);
      setSales([]);
    }
  };

  const defaultRoute = user?.role === "admin" ? "/dashboard" : "/pos";

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to={defaultRoute} replace />
          ) : (
            <LoginPage onLoginSuccess={handleLoginSuccess} />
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
              lowStockCount={lowStockItems.length}
              errorMessage={loadError}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route
          path="dashboard"
          element={
            user?.role === "admin" ? (
              <DashboardPage products={products} sales={sales} />
            ) : (
              <Navigate to="/pos" replace />
            )
          }
        />
        <Route
          path="pos"
          element={
            <POSPage
              products={products}
              cart={cart}
              setCart={setCart}
              loading={loading}
              loadError={loadError}
              onSaleCompleted={loadStoreData}
            />
          }
        />
        <Route
          path="products"
          element={
            <ProductsPage
              products={products}
              user={user}
              categories={categories}
              loading={loading}
              onRefreshProducts={loadStoreData}
            />
          }
        />
        <Route
          path="products/:id"
          element={
            <ProductDetailPage
              products={products}
              user={user}
              categories={categories}
              loading={loading}
              onRefreshProducts={loadStoreData}
            />
          }
        />
        <Route
          path="low-stock"
          element={
            <LowStockPage
              lowStockItems={lowStockItems}
              loading={loading}
              onRefreshLowStock={loadStoreData}
            />
          }
        />
        <Route path="sales" element={<SalesPage sales={sales} user={user} />} />
        <Route index element={<Navigate to={defaultRoute} replace />} />
      </Route>
      <Route path="*" element={<Navigate to={user ? defaultRoute : "/login"} replace />} />
    </Routes>
  );
}
