//Toy Files H3h3

import React, { useState, useEffect, useContext } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { UserContext } from "../../contexts/UserContext";
import { getUserByNama, updateUser, deleteUser } from "../../controllers/usersController";

const EditUser = () => {
  const { user } = useContext(UserContext);
  const [nama, setNama] = useState("");
  const [form, setForm] = useState({
    nama: "",
    faskes: "",
    email: "",
    password: "",
    passwordConfirm: "",
    role: "",
  });
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const data = await getUserByNama(nama);
      setForm(data);
    } catch (error) {
      console.error("Error fetching user:", error);
      setError(error.message);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await updateUser(form._id, form);
      navigate("/user-management");
    } catch (error) {
      console.error("Error editing user:", error);
      setError(error.message);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await deleteUser(form._id);
      navigate("/user-management");
    } catch (error) {
      console.error("Error deleting user:", error);
      setError(error.message);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white shadow-md rounded-md">
      <h2 className="text-2xl font-semibold mb-6">Edit User</h2>
      <form onSubmit={handleSearch}>
        <div className="mb-4">
          <label htmlFor="nama" className="block text-sm font-medium text-gray-700 mb-1">
            Nama
          </label>
          <input
            type="text"
            id="nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-500 text-white font-medium rounded-md shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Search
        </button>
      </form>
      {form.nama && (
        <form onSubmit={handleEdit}>
          <div className="mb-4">
            <label htmlFor="faskes" className="block text-sm font-medium text-gray-700 mb-1">
              Faskes
            </label>
            <input
              type="text"
              id="faskes"
              value={form.faskes}
              onChange={(e) => setForm({ ...form, faskes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              id="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="mb-4">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="mb-4">
            <label htmlFor="passwordConfirm" className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              id="passwordConfirm"
              value={form.passwordConfirm}
              onChange={(e) => setForm({ ...form, passwordConfirm: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="mb-4">
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <select
              id="role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Role</option>
              <option value="sa">Super Admin</option>
              <option value="faskes">Faskes</option>
              <option value="konsulen">Konsulen</option>
              <option value="analisis">Analisis</option>
              <option value="administrasi">Administrasi</option>
            </select>
          </div>
          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white font-medium rounded-md shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Edit User
            </button>
            <button
              type="button"
              className="px-4 py-2 bg-red-500 text-white font-medium rounded-md shadow-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              onClick={handleDelete}
            >
              Delete User
            </button>
          </div>
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        </form>
      )}
    </div>
  );
};
export default EditUser;

