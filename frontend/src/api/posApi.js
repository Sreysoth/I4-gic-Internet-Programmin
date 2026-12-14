import axios from "axios";

const handleUnauthorized = () => {
  localStorage.removeItem("pos_token");
  localStorage.removeItem("pos_user");
  window.dispatchEvent(new Event("pos:unauthorized"));
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pos_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.endsWith("/login")) {
      handleUnauthorized();
    }

    return Promise.reject(error);
  }
);

export const loginApi = (credentials) => api.post("/login", credentials);
export const logoutApi = () => api.post("/logout");
export const fetchCurrentUser = () => api.get("/user");

export const fetchCategories = () => api.get("/categories");
export const fetchProducts = (params = {}) => api.get("/products", { params });
export const fetchProductById = (id) => api.get(`/products/${id}`);
export const createProductApi = (payload) => api.post("/products", payload);
export const updateProductApi = (id, payload) => api.put(`/products/${id}`, payload);
export const createVariantApi = (productId, payload) =>
  api.post(`/products/${productId}/variants`, payload);
export const createStockMovementApi = (variantId, payload) =>
  api.post(`/variants/${variantId}/stock-movements`, payload);

export const fetchLowStock = (params = {}) => api.get("/low-stock", { params });

export const fetchSales = () => api.get("/sales");
export const createSaleApi = (payload) => api.post("/sales", payload);

export default api;