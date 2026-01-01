import { Link } from "react-router-dom";
import { getUser } from "../utils/auth";

export default function Sidebar() {
  const user = getUser();

  return (
    <aside className="w-64 bg-gray-900 text-white p-6 sticky top-0 h-screen">
      <h1 className="text-xl font-bold mb-6">Smart Booking</h1>

      <nav className="space-y-3">
        <Link to="/" className="block hover:text-blue-400">
          Dashboard
        </Link>

        {/* USER */}
        {user?.role === "USER" && (
          <Link to="/appointments" className="block hover:text-blue-400">
            Appointments
          </Link>
        )}

        {/* PROVIDER */}
        {user?.role === "PROVIDER" && (
          <Link to="/provider-slots" className="block hover:text-blue-400">
            My Slots
          </Link>
        )}

        {/* ADMIN */}
        {user?.role === "ADMIN" && (
          <>
            <Link to="/appointments" className="block hover:text-blue-400">
              Appointments
            </Link>
            <Link to="/users" className="block hover:text-blue-400">
              User Management
            </Link>
            <Link to="/providers" className="block hover:text-blue-400">
              Provider Management
            </Link>
          </>
        )}
      </nav>
    </aside>
  );
}
