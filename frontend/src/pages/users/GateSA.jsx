import React, { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UserContext } from "../../contexts/UserContext";

const roles = ["SA", "Administrasi", "Analis", "Faskes", "Konsulen"];

const Gate = () => {
  const navigate = useNavigate();
  const { setUser } = useContext(UserContext);
  const [navOpen, setNavOpen] = useState(false);
  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  const handleRoleSelect = (role) => {
    setUser((prevUser) => ({ ...prevUser, role: role.toLowerCase() }));
    navigate(`/${role.toLowerCase()}-dashboard`); // Navigate to the corresponding dashboard
  };

  return (
    <section className="flex justify-center px-4 md:px-8">
      <div className="w-full max-w-3xl">
        {/* Burger Icon */}
        <button
          onClick={openNav}
          className="fixed z-50 p-2 top-4 left-4 text-gray-700 hover:text-gray-900"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>

        {/* Side Navigation */}
        <div
          id="mySidenav"
          className={`fixed h-full top-0 left-0 bg-white shadow-lg overflow-x-hidden transition-all duration-300 z-40
          ${navOpen ? "w-64" : "w-0"}`}
        >
          <button
            onClick={closeNav}
            className="absolute top-2 right-4 text-gray-500 hover:text-gray-700 text-3xl"
          >
            &times;
          </button>
          <div className="result-page p-4 bg-white shadow-md rounded-lg w-full max-w-5xl">
          <div className="p-4 pt-16">
            <div className="space-y-2">
              <Link
                to="/sa-dashboard"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Dashboard
              </Link>
              <Link
                to="/register"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Register User
              </Link>
              <Link
                to="/edit-user"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Edit User
              </Link>
              <Link
                to="/sa-search-sample"
                className="block py-2 px-3 hover:bg-gray-100 rounded"
              >
                Search Samples
              </Link>
            </div>
          </div>
          </div>
        </div>
        
        <div
          id="main"
          className={`min-h-screen transition-all duration-300 ${
            navOpen ? "ml-64" : "ml-0"
          }`}
        >
          <h1 className="text-2xl font-bold my-6 text-center">
            Select Your Role
          </h1>
          <div className="flex flex-col space-y-2">
            {roles.map((role) => (
              <button
                key={role}
                onClick={() => handleRoleSelect(role)}
                className="bg-blue-500 text-white p-2 rounded"
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Gate;
