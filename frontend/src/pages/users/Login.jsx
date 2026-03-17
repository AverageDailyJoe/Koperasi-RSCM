import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";

import { loginUser } from "../../controllers/usersController";
import { UserContext } from "../../contexts/UserContext";
import Alert from "../../components/Alert";

const Login = () => {
  // Use user context
  const { setUser } = useContext(UserContext);

  // Use navigate hook
  const navigate = useNavigate();

  // Error state
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form data state
  const [username, setusername] = useState("");
  const [password, setPassword] = useState("");

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!username || !password) {
      setError("Isi Username dan Password Anda !");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Login the user
      const data = await loginUser(username, password);
      setUser({
        username: data.username,
        nama: data.nama,
        lokasi: data.lokasi,
        role: data.role,
      });
      
      // Navigate to dashboard
      navigate("/gate");
    } catch (error) {
      // More specific error messages
      if (error.message.includes("user-not-found") || error.message.includes("wrong-password")) {
        setError("Invalid username or password");
      } else {
        setError(error.message || "Gagal Masuk. Coba Refresh Halaman Ini.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center items-start h-screen pt-20">
      <section className="card w-1/2">
        <h1 className="title">Masuk Ke Akun Anda</h1>

        <form onSubmit={handleLogin}>
          <input
            type="username"
            placeholder=" Username"
            className="input block w-full"
            value={username}
            onChange={(e) => {
              setusername(e.target.value);
              setError(null); // Clear error when user starts typing
            }}
            autoFocus
          />
          <input
            type="password"
            placeholder="Kata Sandi"
            className="input block w-full"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null); // Clear error when user starts typing
            }}
          />
          <button 
            className="btn" 
            disabled={isSubmitting}
          >
            {isSubmitting ? "Logging in..." : "Login"}
          </button>
        </form>

        {error && (
          <Alert 
            msg={error} 
            type="error" 
            onClose={() => setError(null)} 
          />
        )}
      </section>
    </div>
  );
};

export default Login;