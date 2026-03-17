import React, { useState, useEffect } from "react";
import {
  registerUser,
  updateUser,
  deleteUser,
  searchUserByusername,
} from "../../../controllers/usersController";
import ErrorModal from "@/pages/Components/ErrorModal";
import SuccessModal from "@/pages/Components/SuccessModal";
import { Link } from "react-router-dom";

const initialFormState = {
  nama: "",
  lokasi: "",
  username: "",
  password: "",
  passwordConfirm: "",
  role: "",
};

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [searchusername, setSearchusername] = useState("");
  const [form, setForm] = useState(initialFormState);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [navOpen, setNavOpen] = useState(false);
  const openNav = () => {
    setNavOpen(true);
  };

  const closeNav = () => {
    setNavOpen(false);
  };

  const [editingUserId, setEditingUserId] = useState(null);

  // ... (fungsi fetchUsers dan useEffect tidak berubah)
  const fetchUsers = async () => {
    try {
      setError(null); // Bersihkan error setiap kali fetch
      const res = await fetch("/api/users", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(
          errorData.message || `HTTP error! status: ${res.status}`
        );
      }
      const data = await res.json();
      if (Array.isArray(data)) {
        setUsers(data);
      } else if (data && Array.isArray(data.data)) {
        setUsers(data.data);
      } else if (data && Array.isArray(data.users)) {
        setUsers(data.users);
      } else {
        console.warn("API response is not an array:", data);
        setUsers([]);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      setError(error.message);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ... (fungsi handleSearch tidak berubah)
  const handleSearch = async () => {
    try {
      setError(null); // kalau memang ada state error lain
      setShowError(false); // reset modal error sebelum search

      if (!searchusername.trim()) {
        fetchUsers();
        return;
      }

      const data = await searchUserByusername(searchusername);

      if (data) {
        if (typeof data === "object" && !Array.isArray(data)) {
          setUsers([data]);
        } else if (Array.isArray(data)) {
          setUsers(data);
        } else {
          setUsers([]);
        }
      } else {
        setUsers([]);
      }
    } catch (error) {
      console.error("Error searching user:", error);

      // Tampilkan modal error
      setErrorMsg(error.message || "Terjadi kesalahan saat mencari user");
      setShowError(true);
    }
  };

  const handleCreate = async () => {
    try {
      if (
        !form.nama ||
        !form.lokasi ||
        !form.username ||
        !form.password ||
        !form.passwordConfirm ||
        !form.role
      ) {
        setError("All fields are required.");
        return;
      }
      if (form.password !== form.passwordConfirm) {
        setError("Passwords do not match.");
        return;
      }

      // Panggil registerUser dan TANGKAP HASILNYA di variabel newUser
      const newUser = await registerUser(
        form.nama,
        form.username,
        form.password,
        form.passwordConfirm,
        form.lokasi,
        form.role
      );

      // PERBAIKAN UTAMA: Tambahkan user baru ke state yang ada, TANPA memanggil fetchUsers()
      // Kita gunakan spread operator (...) untuk membuat array baru dari users lama + newUser
      setUsers([...users, newUser]);

      // Reset state setelah berhasil
      setShowSuccess(true);

      setForm(initialFormState);
      showError(true);
    } catch (error) {
      console.error("Error creating user:", error);
      showError(true);
    }
  };

  // << FUNGSI handleUpdate DIHAPUS KARENA TIDAK DIPERLUKAN LAGI >>

  const handleEditClick = (user) => {
    setEditingUserId(user._id);
    setError(null);
    setForm({
      nama: user.nama,
      lokasi: user.lokasi,
      username: user.username,
      role: user.role,
      password: "",
      passwordConfirm: "",
    });
  };

  const handleSaveChanges = async () => {
    if (!editingUserId) return;

    try {
      setError(null); // Bersihkan error lama

      // Siapkan data yang akan diupdate.
      // 'role' tidak disertakan karena backend tidak menanganinya saat update.
      const updatedData = {
        nama: form.nama,
        lokasi: form.lokasi,
        username: form.username,
      };

      if (form.password) {
        // Validasi apakah password konfirmasi cocok
        if (form.password !== form.passwordConfirm) {
          setError("New passwords do not match.");
          // Tampilkan notifikasi error dan hentikan fungsi
          setErrorMsg("Password baru tidak cocok.");
          setShowError(true);
          return;
        }
        // Jika cocok, tambahkan password ke data yang akan dikirim
        updatedData.password = form.password;
      }

      // Panggil fungsi controller yang sudah diperbaiki
      const updatedUserFromServer = await updateUser(
        editingUserId,
        updatedData
      );

      // --- PENINGKATAN: Update state secara lokal (lebih efisien) ---
      // Cari user yang diedit di dalam state `users`, lalu ganti dengan data baru dari server.
      setUsers(
        users.map((user) =>
          user._id === editingUserId ? updatedUserFromServer : user
        )
      );

      setEditingUserId(null);
      setForm(initialFormState);
      setSuccessMsg("User details updated successfully!");
      setShowSuccess(true);
    } catch (error) {
      console.error("Error updating user:", error);
      setErrorMsg(error.message);
      setShowError(true);
    }
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
    setForm(initialFormState);
    setError(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await deleteUser(id);

      setUsers(users.filter((user) => user._id !== id));

      // Tampilkan notifikasi sukses
      setSuccessMsg("User deleted successfully!");
      setShowSuccess(true);
    } catch (error) {
      console.error("Error deleting user:", error);
      // Tampilkan notifikasi error
      setErrorMsg(error.message);
      setShowError(true);
    }
  };

  const IconPencil = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="w-4 h-4"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
      />
    </svg>
  );

  const IconTrash = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="w-4 h-4"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
      />
    </svg>
  );

  return (
    <section className="card p-6 bg-white shadow-md rounded-lg">
      <section
        className={`min-h-screen bg-zinc-50 transition-all duration-300 ${
          navOpen ? "pl-64" : "pl-0"
        }`}
      >
        {/* Sidebar Overlay */}
        {navOpen && (
          <div
            className="fixed inset-0 bg-opacity-50 z-30"
            onClick={closeNav}
          />
        )}
        {/* Burger Icon */}
        <button onClick={openNav} className="fixed z-40 p-3 top-4 left-4 ">
          <svg
            className="h-6 w-6 text-gray-700"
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
          className={`fixed h-full top-0 left-0 bg-white shadow-xl transition-all duration-300 z-40 ${
            navOpen ? "w-64" : "-translate-x-full"
          }`}
        >
          <div className="h-full flex flex-col">
            <div className="p-4 border-b">
              <button
                onClick={closeNav}
                className="absolute top-3 right-4 text-gray-500 hover:text-gray-700 text-2xl"
              >
                &times;
              </button>
              <h2 className="text-xl font-semibold text-gray-800 mt-2">Menu</h2>
            </div>
            <div className="p-4 flex-1 space-y-1">
              <Link
                to="/sa-dashboard"
                className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
              >
                <span className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
                    />
                  </svg>
                  Dashboard
                </span>
              </Link>

              <Link
                to="/simpanan"
                className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
              >
                <span className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z"
                    />
                  </svg>
                  Simpanan
                </span>
              </Link>

              <Link
                to="/pinjaman"
                className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
              >
                <span className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v7.5m2.25-6.466a9.016 9.016 0 0 0-3.461-.203c-.536.072-.974.478-1.021 1.017a4.559 4.559 0 0 0-.018.402c0 .464.336.844.775.994l2.95 1.012c.44.15.775.53.775.994 0 .136-.006.27-.018.402-.047.539-.485.945-1.021 1.017a9.077 9.077 0 0 1-3.461-.203M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                    />
                  </svg>
                  Pinjaman
                </span>
              </Link>

              <Link
                to="/report-anggota"
                className="block py-3 px-4 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-700 transition-colors"
              >
                <span className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184"
                    />
                  </svg>
                  Laporan
                </span>
              </Link>
            </div>
            <div className="p-4 text-sm border-t border-gray-700 opacity-70 whitespace-nowrap overflow-hidden">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                © 2025 Koperasi RSCM
              </span>
            </div>
          </div>
        </div>

        {/* --- KONTEN UTAMA --- */}
        <main className="flex-1 p-6 lg:p-10">
          <button
            onClick={openNav}
            className="lg:hidden fixed z-20 p-2 bg-white rounded-md shadow top-4 left-4"
          >
            {/* Burger Icon */}
            <svg
              className="h-6 w-6 text-slate-700"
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

          {/* */}
          <ErrorModal
            show={showError}
            onClose={() => setShowError(false)}
            message={errorMsg}
          />
          <SuccessModal
            show={showSuccess}
            onClose={() => setShowSuccess(false)}
            message={successMsg}
          />

          {/* */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">
                Manajemen User
              </h1>
              <p className="text-slate-500 mt-1">
                Buat, edit, dan kelola akun pengguna sistem.
              </p>
            </div>
            <div className="flex items-center mt-4 sm:mt-0">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari username..."
                  value={searchusername}
                  onChange={(e) => setSearchusername(e.target.value)}
                  className="border border-slate-300 rounded-md py-2 pl-10 pr-4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all w-full sm:w-64"
                />
                <svg
                  className="w-5 h-5 text-slate-400 absolute top-1/2 left-3 transform -translate-y-1/2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <button
                onClick={handleSearch}
                className="ml-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                Cari
              </button>
            </div>
          </div>

          {/* */}
          <div className="bg-white shadow-lg rounded-xl p-6 mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4 border-b pb-3">
              {editingUserId ? "Edit User" : "Buat Akun Baru"}
            </h2>
            {/* */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 border-black-200 rounded-xl p-6">
              <input
                type="text"
                placeholder="Nama User"
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                className="border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              />
              <input
                type="text"
                placeholder="Lokasi"
                value={form.lokasi}
                onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
                className="border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              />
              <input
                type="text"
                placeholder="Username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              />
              <input
                type="text"
                placeholder="Role (e.g., admin, staff)"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              />

              {/* */}
              {!editingUserId ? (
                <>
                  <input
                    type="password"
                    placeholder="Kata Sandi"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    className="border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  <input
                    type="password"
                    placeholder="Konfirmasi Kata Sandi"
                    value={form.passwordConfirm}
                    onChange={(e) =>
                      setForm({ ...form, passwordConfirm: e.target.value })
                    }
                    className="border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </>
              ) : (
                <>
                  <input
                    type="password"
                    placeholder="Password Baru (opsional)"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    className="border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  />
                  <input
                    type="password"
                    placeholder="Konfirmasi Password Baru"
                    value={form.passwordConfirm}
                    onChange={(e) =>
                      setForm({ ...form, passwordConfirm: e.target.value })
                    }
                    className="border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </>
              )}
            </div>

            {/* */}
            <div className="flex items-center space-x-3 mt-6 pt-4 border-t">
              {editingUserId ? (
                <>
                  <button
                    onClick={handleSaveChanges}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                  >
                    Simpan Perubahan
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="px-4 py-2 bg-slate-200 text-slate-700 rounded-md hover:bg-slate-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400 transition-colors"
                  >
                    Batal
                  </button>
                </>
              ) : (
                <button
                  onClick={handleCreate}
                  className="px-4 py-2 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors"
                >
                  Buat Akun
                </button>
              )}
            </div>
          </div>

          {/* */}
          <div className="bg-white shadow-lg rounded-xl">
            <h2 className="text-xl font-semibold text-slate-700 p-6 border-b">
              Daftar Pengguna
            </h2>
            <div className="divide-y divide-slate-100">
              {Array.isArray(users) && users.length > 0 ? (
                users.map((u) => (
                  <div
                    key={u._id}
                    className="flex justify-between items-center p-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold mr-4">
                        {u.nama.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-slate-800 font-semibold">{u.nama}</p>
                        <p className="text-slate-500 text-sm">
                          {u.username} -{" "}
                          <span className="font-medium text-slate-600">
                            {u.role}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditClick(u)}
                        className="p-2 text-slate-500 rounded-md hover:bg-slate-200 hover:text-slate-700 transition-colors"
                        title="Edit User"
                      >
                        <IconPencil />
                      </button>
                      <button
                        onClick={() => handleDelete(u._id)}
                        className="p-2 text-rose-500 rounded-md hover:bg-rose-100 hover:text-rose-700 transition-colors"
                        title="Delete User"
                      >
                        <IconTrash />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 p-6 text-center">
                  Tidak ada pengguna yang ditemukan.
                </p>
              )}
            </div>
          </div>
        </main>
      </section>
    </section>
  );
};

export default UserManagement;
