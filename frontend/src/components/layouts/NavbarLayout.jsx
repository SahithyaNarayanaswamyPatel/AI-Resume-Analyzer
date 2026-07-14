import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Award, Home } from "lucide-react";

const NavbarLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div>
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-blue-600 flex items-center gap-2">
                <Award size={24} />
                HireNeu
              </span>
            </div>
            <nav className="hidden md:flex space-x-4">
              <button
                onClick={() => navigate("/dashboard")}
                className={`px-3 py-2 text-sm font-medium rounded-md flex items-center gap-1.5 ${
                  location.pathname === "/dashboard"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-500 hover:text-blue-600"
                }`}
              >
                <Home size={16} />
                Dashboard
              </button>
            </nav>
          </div>
        </div>
      </header>
      <main className="p-4">{children}</main>
    </div>
  );
};

export default NavbarLayout;
