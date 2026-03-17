import { useContext } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";

import { UserContext } from "../contexts/UserContext";

const Layout = () => {
  // Use navigate hook
  const navigate = useNavigate();

  // Grab the User global state
  const { user, setUser } = useContext(UserContext);

  // Handle logout
  const handleLogout = () => {
    if (confirm("Confirm Logout?")) {
      // Reset the User state
      setUser({ username: null, posts: [] });
      // Remove the items from local storage
      localStorage.removeItem("username");
      localStorage.removeItem("token");
      // Navigate to Home page
      navigate("/");
    }
  };

  return (
    <>
      {/* Centered Header with Improved Styling */}
      <header className="bg-[#008b02] text-white shadow-md">
        <div className="container mx-auto flex items-center justify-between p-4">
          <div className="flex items-center justify-center flex-1"></div>

          <nav className="flex items-center">
            {user.username ? (
              <div className="flex items-center gap-6">
                <span className="font-medium">Halo, {user.nama}</span>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-white text-green-600 rounded-md font-medium hover:bg-gray-100 transition-colors"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link
                  to="/login"
                  className="px-4 py-2 bg-white text-green-600 rounded-md font-medium hover:bg-gray-100 transition-colors"
                >
                  Login
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="container mx-auto p-4">
        <Outlet />
      </main>
    </>
  );
};

export default Layout;
