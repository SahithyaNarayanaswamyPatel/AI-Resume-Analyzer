import React from "react";
import AppRoutes from "./routes/AppRoutes";
import AdminRoutes from "./routes/AdminRoutes";

function App() {
  return (
    <div className="min-h-screen">
      <AdminRoutes />
      <AppRoutes />
      
    </div>
  );
}

export default App;

