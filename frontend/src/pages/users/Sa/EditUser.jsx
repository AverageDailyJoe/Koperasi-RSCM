import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../../../contexts/UserContext";
import {
  searchUserByusername,
  updateUser,
  deleteUser,
} from "../../../controllers/usersController";

const EditUser = () => {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const [searchusername, setSearchusername] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState(null);
  const [navOpen, setNavOpen] = useState(false);

  const [successMessage, setSuccessMessage] = useState(null);

  // Form state for user details
  const [form, setForm] = useState({
    nama: "",
    lokasi: "",
    username: "",
    password: "",
    passwordConfirm: "",
    role: "",
  });

  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  // Separate states for change options
  const [changeusername, setChangeusername] = useState(false);
  const [changePassword, setChangePassword] = useState(false);
  const [changelokasi, setChangelokasi] = useState(false);

  const handleSearchUser = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    try {
      if (!searchusername) {
        setError("Please enter an username to search");
        return;
      }

      const foundUser = await searchUserByusername(searchusername);

      if (!foundUser) {
        setError("User not found");
        return;
      }

      setSelectedUser(foundUser);
      setForm({
        nama: foundUser.nama || "",
        lokasi: foundUser.lokasi || "",
        username: foundUser.username || "",
        password: "",
        passwordConfirm: "",
      });
      setIsEditMode(true);
      setSuccessMessage("User found successfully");
    } catch (error) {
      console.error("Error searching user:", error);
      setError(error.message || "Error searching for user");
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    try {
      if (changePassword && form.password !== form.passwordConfirm) {
        setError("Passwords do not match");
        return;
      }

      if (form.nama !== selectedUser.nama) {
        await changeName(selectedUser._id, form.nama);
      }
      if (changeusername && form.username !== selectedUser.username) {
        await changeusername(selectedUser._id, form.username);
      }
      if (changePassword && form.password) {
        await changePassword(selectedUser._id, form.password);
      }
      // Note: No backend API for lokasi update, so skip or implement separately if needed

      setSuccessMessage("User updated successfully");

      // Refresh user data
      const updatedUser = await searchUserByusername(
        changeusername ? form.username : searchusername
      );
      setSelectedUser(updatedUser);
      setForm({
        nama: updatedUser.nama || "",
        lokasi: updatedUser.lokasi || "",
        username: updatedUser.username || "",
        password: "",
        passwordConfirm: "",
      });

      // Reset change toggles
      setChangeusername(false);
      setChangePassword(false);
      setChangelokasi(false);
      setChangeRole(false);
    } catch (error) {
      console.error("Error editing user:", error);
      setError(error.message || "Error updating user");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await deleteUser(selectedUser._id);
      setSuccessMessage("User deleted successfully");
      setSelectedUser(null);
      setIsEditMode(false);
      setForm({
        nama: "",
        lokasi: "",
        username: "",
        password: "",
        passwordConfirm: "",
        role: "",
      });
      setSearchusername("");
    } catch (error) {
      console.error("Error deleting user:", error);
      setError(error.message || "Error deleting user");
    }
  };

  return (
    <div
      className={`transition-all duration-300 ${
        navOpen ? "bg-white bg-opacity-40" : "bg-white"
      }`}
    >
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
              to="/role"
              className="block py-2 px-3 hover:bg-gray-100 rounded"
            >
              Login As Role
            </Link>
          </div>
        </div>
      </div>

      <div
        id="main"
        className={`min-h-screen transition-all duration-300 ${
          navOpen ? "ml-64" : "ml-0"
        }`}
      >
        <div className="container mx-auto p-6">
          {/* Search form */}
          <form onSubmit={handleSearchUser} className="mb-6">
            <div className="flex items-center mb-4">
              <input
                type="username"
                placeholder="Search user by username"
                value={searchusername}
                onChange={(e) => setSearchusername(e.target.value)}
                className="flex-1 px-3 py-2 border border-blue-300 rounded-l-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white font-medium rounded-r-md shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="mb-4 p-2 bg-green-100 text-green-700 rounded">
            {successMessage}
          </div>
        )}

        {/* Edit form */}
        {isEditMode && selectedUser && (
          <form onSubmit={handleEdit}>
            <div className="mb-4">
              <label
                htmlFor="nama"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Nama
              </label>
              <input
                type="text"
                id="nama"
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* username section with toggle */}
            <div className="mb-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="username"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  username
                </label>
                <label className="inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={changeusername}
                    onChange={() => setChangeusername(!changeusername)}
                    className="sr-only peer"
                  />
                  <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    Change username
                  </span>
                </label>
              </div>
              <input
                type="username"
                id="username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                disabled={!changeusername}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                  !changeusername ? "bg-gray-100" : ""
                }`}
              />
            </div>

            {/* Password section with toggle */}
            <div className="mb-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Password
                </label>
                <label className="inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={changePassword}
                    onChange={() => setChangePassword(!changePassword)}
                    className="sr-only peer"
                  />
                  <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    Change Password
                  </span>
                </label>
              </div>
              <input
                type="password"
                id="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                disabled={!changePassword}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                  !changePassword ? "bg-gray-100" : ""
                }`}
              />
            </div>

            {/* Confirm Password field (only visible when changePassword is true) */}
            {changePassword && (
              <div className="mb-4">
                <label
                  htmlFor="passwordConfirm"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Confirm Password
                </label>
                <input
                  type="password"
                  id="passwordConfirm"
                  value={form.passwordConfirm}
                  onChange={(e) =>
                    setForm({ ...form, passwordConfirm: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            )}

            {/* lokasi section with toggle */}
            <div className="mb-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="lokasi"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  lokasi
                </label>
                <label className="inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={changelokasi}
                    onChange={() => setChangelokasi(!changelokasi)}
                    className="sr-only peer"
                  />
                  <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    Change lokasi
                  </span>
                </label>
              </div>
              <input
                type="text"
                id="lokasi"
                value={form.lokasi}
                onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
                disabled={!changelokasi}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                  !changelokasi ? "bg-gray-100" : ""
                }`}
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white font-medium rounded-md shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Update User
              </button>
              <button
                type="button"
                className="px-4 py-2 bg-red-500 text-white font-medium rounded-md shadow-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                onClick={handleDelete}
              >
                Delete User
              </button>
            </div>
          </form>
        )}

        {/* If no user is selected yet */}
        {!isEditMode && (
          <div className="text-center p-4 border border-gray-200 rounded-md">
            <p className="text-gray-600">
              Search for a user by username to edit their details.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EditUser;
