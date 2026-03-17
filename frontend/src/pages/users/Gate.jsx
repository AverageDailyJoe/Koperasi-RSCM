import React, { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../../contexts/UserContext';
import { getUserRole } from '../../controllers/usersController.js'; // Add this import

const Gate = () => {
  const navigate = useNavigate();
  const { user, setUser } = useContext(UserContext);

  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        // Fetch the user's role from the backend
        const roleData = await getUserRole(user.username); // Pass the user's username
        const role = roleData?.role;

        // Update the user context with the fetched role
        setUser((prevUser) => ({ ...prevUser, role }));

        // Redirect to the respective dashboard based on the role
        switch (role.toLowerCase()) {
          case 'user':
            navigate('/dashboard');
            break;
          case 'sa':
            navigate('/sa-dashboard');
            break;
          case 'analis':
            navigate('/analis-dashboard');
            break;
          case 'lokasi':
            navigate('/lokasi-dashboard');
            break;
          case 'konsulen':
            navigate('/konsulen-dashboard');
            break;
          default:
            console.error('Unknown role:', role);
            navigate('/login'); // Redirect to login if role is unknown
        }
      } catch (error) {
        console.error('Error fetching user role:', error);
        navigate('/login'); // Redirect to login if there's an error
      }
    };

    // Only fetch the role if the user is logged in
    if (user.username) {
      fetchUserRole();
    } else {
      navigate('/login'); // Redirect to login if no user is logged in
    }
  }, [user.username, navigate, setUser]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <h1 className="text-3xl font-bold mb-4">Loading your dashboard...</h1>
      <p className="text-gray-600">Please wait while we redirect you.</p>
    </div>
  );
};

export default Gate;