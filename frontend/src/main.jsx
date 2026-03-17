import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./assets/app.css";
import UserProvider from "./contexts/UserContext.jsx";
import SampleProvider from "./contexts/SampleContext.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <SampleProvider>
      <UserProvider>
        <App />
      </UserProvider>
    </SampleProvider>
  </React.StrictMode>
);
