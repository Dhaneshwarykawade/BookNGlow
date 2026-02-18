import { useState, useEffect } from "react";
import { auth, db } from "../Firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, User, LogOut, Calendar, LayoutDashboard } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";

export default function Navbar() {
  const [user] = useAuthState(auth);
  const [menuOpen, setMenuOpen] = useState(false);
  const [role, setRole] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRole = async () => {
      if (user) {
        const ref = doc(db, "users", user.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setRole(snap.data().role || "customer");
        }
      }
    };
    fetchRole();
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const getInitials = () => {
    if (!user) return "U";
    if (user.displayName) return user.displayName.charAt(0).toUpperCase();
    return user.email.charAt(0).toUpperCase();
  };

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 80 }}
      className="fixed top-0 left-0 w-full z-50 backdrop-blur-lg bg-gradient-to-r from-gray-900/80 via-gray-800/70 to-gray-900/80 shadow-xl"
    >
      <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
        {/* Logo */}
        <motion.h1
          whileHover={{ scale: 1.05, textShadow: "0 0 8px #f472b6" }}
          className="text-2xl font-bold bg-gradient-to-r from-amber-300 via-pink-400 to-purple-500 bg-clip-text text-transparent cursor-pointer"
          onClick={() =>
            navigate(role === "admin" ? "/admin-dashboard" : "/")
          }
        >
          BookNGlow 💫
        </motion.h1>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-6">
          {role === "admin" ? (
            <>
              <motion.button
                whileHover={{ scale: 1.1 }}
                onClick={() => navigate("/admin-dashboard")}
                className="flex items-center gap-2 bg-gradient-to-r from-amber-400 to-pink-400 text-gray-900 px-5 py-2 rounded-xl font-semibold hover:shadow-lg hover:shadow-pink-400/30 transition-all"
              >
                <LayoutDashboard size={18} /> Dashboard
              </motion.button>
            </>
          ) : (
            <>
              <motion.button
                whileHover={{ scale: 1.1 }}
                onClick={() => navigate("/my-bookings")}
                className="flex items-center gap-2 bg-gradient-to-r from-amber-400 to-pink-400 text-gray-900 px-5 py-2 rounded-xl font-semibold hover:shadow-lg hover:shadow-pink-400/30 transition-all"
              >
                <Calendar size={18} /> My Bookings
              </motion.button>
            </>
          )}

          {/* Profile Dropdown */}
          <div className="relative">
            <motion.div
              whileHover={{ scale: 1.05 }}
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-gradient-to-r from-pink-400 to-amber-400 text-gray-900 font-bold cursor-pointer"
            >
              {getInitials()}
            </motion.div>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-3 w-44 bg-gray-800 border border-gray-700 rounded-xl shadow-lg overflow-hidden"
                >
                  <button
                    onClick={() =>
                      navigate(role === "admin" ? "/admin-profile" : "/profile")
                    }
                    className="flex items-center gap-2 px-4 py-2 text-gray-200 hover:bg-gray-700 w-full"
                  >
                    <User size={16} /> {role === "admin" ? "Admin" : "Profile"}
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 text-pink-400 hover:bg-gray-700 w-full"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <button onClick={() => setMenuOpen(!menuOpen)} className="text-white">
            {menuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-gray-900/90 backdrop-blur-xl border-t border-gray-700 px-6 py-4 space-y-4"
          >
            {role === "admin" ? (
              <button
                onClick={() => navigate("/admin-dashboard")}
                className="flex items-center gap-2 text-gray-200 hover:text-pink-400 w-full"
              >
                <LayoutDashboard size={18} /> Dashboard
              </button>
            ) : (
              <button
                onClick={() => navigate("/my-bookings")}
                className="flex items-center gap-2 text-gray-200 hover:text-pink-400 w-full"
              >
                <Calendar size={18} /> My Bookings
              </button>
            )}
            <button
              onClick={() =>
                navigate(role === "admin" ? "/admin-profile" : "/profile")
              }
              className="flex items-center gap-2 text-gray-200 hover:text-pink-400 w-full"
            >
              <User size={18} /> {role === "admin" ? "Admin" : "Profile"}
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-pink-400 hover:text-pink-300 w-full"
            >
              <LogOut size={18} /> Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
