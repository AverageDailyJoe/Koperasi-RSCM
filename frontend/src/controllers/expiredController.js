import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000/api",
});

// Interceptor untuk handle error response
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const message = error.response.data.error;

      if (message === "Sesi telah berakhir, harap masuk lagi") {
        alert(message); // Atau pakai toast/notification
        localStorage.removeItem("token"); // Hapus token
        window.location.href = "/login"; // Redirect ke login
      }
    }
    return Promise.reject(error);
  }
);

export default api;
