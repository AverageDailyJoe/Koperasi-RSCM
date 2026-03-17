import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { updateUserNew } from '../../../controllers/usersController.js';
import { UserContext } from '../../../contexts/UserContext.jsx';

const UserUpdateForm = () => {
  const { id } = useParams();
  const { user: currentUser, setUser } = useContext(UserContext);

  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    faskes: '',
    role: ''
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Asumsikan currentUser adalah user yang sedang diupdate
        setFormData({
          nama: currentUser?.nama || '',
          email: currentUser?.email || '',
          password: '',
          faskes: currentUser?.faskes || '',
          role: currentUser?.role || ''
        });
        setLoading(false);
      } catch (err) {
        setError('Failed to load user data');
        setLoading(false);
      }
    };

    fetchUserData();
  }, [id, currentUser]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');

      const updatedUser = await updateUserNew(id, formData, token);

      // Jika user sedang mengupdate dirinya sendiri, perbarui context
      if (currentUser._id === id) {
        setUser(updatedUser);
      }

      alert('User updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error updating user');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-md mx-auto mt-8">
      <h2 className="text-2xl font-bold mb-4">Update User</h2>
      {error && <div className="text-red-500 mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1">Name</label>
          <input
            type="text"
            name="nama"
            value={formData.nama}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div>
          <label className="block mb-1">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div>
          <label className="block mb-1">New Password (leave blank to keep current)</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label className="block mb-1">Facility</label>
          <input
            type="text"
            name="faskes"
            value={formData.faskes}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        {currentUser.role === 'admin' && (
          <div>
            <label className="block mb-1">Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full p-2 border rounded"
            >
              <option value="faskes">Faskes</option>
              <option value="lab">Laboratorium</option>
              <option value="dokter">Dokter</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        )}

        <button
          type="submit"
          className="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600"
        >
          Update User
        </button>
      </form>
    </div>
  );
};

export default UserUpdateForm;
