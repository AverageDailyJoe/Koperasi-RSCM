import React, { useState, useContext } from 'react';
import { UserContext } from '../../contexts/UserContext';
import { useNavigate, Link } from 'react-router-dom';

const Profile = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { user } = useContext(UserContext);

    if (loading) {
        return (
            <div className="p-6">
                <div className="bg-white rounded-lg shadow-md p-6 text-center">
                    Loading...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <div className="bg-red-100 text-red-700 rounded-lg shadow-md p-6 text-center">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-md mx-auto">
            
            <div className="bg-white rounded-lg shadow-md p-6">
                <h1 className="text-2xl font-semibold mb-4">Profile</h1>
                <div className="mb-4">
                    <h2 className="text-lg font-medium">Name</h2>
                    <p className="text-gray-700">{user?.nama || 'N/A'}</p>
                </div>
                <div className="mb-4">
                    <h2 className="text-lg font-medium">Email</h2>
                    <p className="text-gray-700">{user?.email || 'N/A'}</p>
                </div>
                <div className="mb-4">
                    <h2 className="text-lg font-medium">Faskes</h2>
                    <p className="text-gray-700">{user?.faskes || 'N/A'}</p>
                </div>
                               
            </div>
        </div>
    );
};

export default Profile;
