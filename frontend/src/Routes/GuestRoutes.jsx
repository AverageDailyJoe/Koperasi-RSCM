import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";

import { UserContext } from "../contexts/UserContext";

const GuestRoutes = () => {
  const { user } = useContext(UserContext);

  // Check if User email is NOT true/exist then show the proper routes otherwise redirect to Login page
  return !user.username ? <Outlet /> : <Navigate to="/login" />;
};

export default GuestRoutes;
