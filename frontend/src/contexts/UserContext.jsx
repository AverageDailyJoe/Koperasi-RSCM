/* eslint-disable react/prop-types */
import { createContext, useState, useEffect } from "react";

// User context to be used in useContext hook
export const UserContext = createContext();

const UserProvider = ({ children }) => {
  // User global state
const [user, setUser] = useState(() => {
  const username = localStorage.getItem("username");
  const nama = localStorage.getItem("nama");
  const lokasi = localStorage.getItem("lokasi");
  const role = localStorage.getItem("role");
  const noAnggota = localStorage.getItem("noAnggota");

  console.log("=== DEBUG useState INIT ===", { username, nama, lokasi, role, noAnggota });

  return { username, nama, lokasi, role, noAnggota, samples: [] };
});

  // Return a custom component to expose User state to the children components
  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
