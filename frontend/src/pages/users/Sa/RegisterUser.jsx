import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom"; // Import Link
import { registerUser } from "../../../controllers/usersController";
import { UserContext } from "../../../contexts/UserContext";
import Alert from "../../../components/Alert";

const Register = () => {
  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    nama: "",
    username: "",
    password: "",
    passwordConfirm: "",
    lokasi:"",
    role: "",
  });

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      await registerUser(
        formData.nama,
        formData.username,
        formData.password,
        formData.passwordConfirm,
        formData.lokasi,
        formData.role
      );
      setUser({ nama: formData.nama, posts: [] });
      setSuccess("Registration successful! You can now log in.");
      navigate('/register');
    } catch (error) {
      setError(error.message);
      setSuccess(null);
    }
  };

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Burger Icon */}
            <button
              onClick={openNav}
              className="fixed z-50 p-2 top-4 left-4 text-gray-700 hover:text-gray-900"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
      
            {/* Side Navigation */}
            <div 
              id="mySidenav"
              className={`fixed h-full top-0 left-0 bg-white shadow-lg overflow-x-hidden transition-all duration-300 z-40
                ${navOpen ? 'w-64' : 'w-0'}`}
            >
              <button 
                onClick={closeNav}
                className="absolute top-2 right-4 text-gray-500 hover:text-gray-700 text-3xl"
              >
                &times;
              </button>
              <div className="p-4 pt-16">
                <div className="space-y-2">
                  <Link to="/sa-dashboard" className="block py-2 px-3 hover:bg-gray-100 rounded">Dashboard</Link>
                  <Link to="/edit-user" className="block py-2 px-3 hover:bg-gray-100 rounded">Edit User</Link>
                  <Link to="/role" className="block py-2 px-3 hover:bg-gray-100 rounded">Login As Role</Link>
                </div>
              </div>
            </div>

      {/* Registration Form (Centered) */}
      <div 
        id="main"
        className={`min-h-screen transition-all duration-300 ${navOpen ? 'ml-64' : 'ml-0'}`}
      >
      <div className="flex-grow flex justify-center items-center">
        <section className="card w-1/2">
          <h1 className="title text-center">Create a new account</h1>
          <form onSubmit={handleRegister} className="p-4">
            <input
              type="text"
              placeholder="Nama"
              className="input block w-full"
              value={formData.nama}
              onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
              autoFocus
            />
            <input
              type="username"
              placeholder="Username"
              className="input block w-full"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              className="input block w-full"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
            <input
              type="password"
              placeholder="Confirm Password"
              className="input block w-full"
              value={formData.passwordConfirm}
              onChange={(e) => setFormData({ ...formData, passwordConfirm: e.target.value })}
            />
            <input
            type="lokasi"
            placeholder="Lokasi"
            className="input block w-full"
            value={formData.lokasi}
            onChange={(e) => setFormData({ ...formData, lokasi: e.target.value})}
            />
            <input
              type="text"
              placeholder="Role"
              className="input block w-full"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            />
            <button className="btn w-full">Register</button>
          </form>
          {error && <Alert msg={error} />}
          {success && <Alert msg={success} type="success" />}
        </section>
      </div>
      </div>
    </div>
  );
};

export default Register;