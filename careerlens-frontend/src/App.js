import React, { useState } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

function App() {
  const [loggedInUser, setLoggedInUser] = useState("");

  const handleLogin = (username) => {
    const raw = (username || "").trim();
    const beforeAt = raw.includes("@") ? raw.split("@")[0] : raw;
    const firstName = beforeAt.split(/\s+/)[0];
    const normalized = firstName
      ? firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase()
      : "Chennu";
    setLoggedInUser(normalized);
  };

  const handleLogout = () => {
    setLoggedInUser("");
  };

  if (loggedInUser) {
    return <Dashboard username={loggedInUser} onLogout={handleLogout} />;
  }

  return <Login onLogin={handleLogin} />;
}

export default App;