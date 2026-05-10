import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;
  const dashboardLink = user?.role === "admin" ? "/admin" : "/user";

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" onClick={onClose} />
      )}

      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between h-16 px-6 border-b">
            <Link to={dashboardLink} className="text-xl font-bold text-gray-800">🛍️ Shop</Link>
            <button onClick={onClose} className="lg:hidden text-gray-500 hover:text-gray-700">✕</button>
          </div>

          <nav className="flex-1 px-4 py-6 overflow-y-auto">
            <ul className="space-y-2">
              <li>
                <Link to={dashboardLink} onClick={onClose}
                  className={`flex items-center px-4 py-3 rounded-lg transition ${isActive(dashboardLink) ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
                  <span className="mr-3 text-lg">🏠</span>
                  {user?.role === "admin" ? "Admin Dashboard" : "Shop"}
                </Link>
              </li>
            </ul>
          </nav>

          <div className="border-t px-4 py-4">
            <div className="flex items-center mb-4 px-4">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
            </div>
            <button onClick={logout} className="w-full flex items-center px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition">
              <span className="mr-3">🚪</span>
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
