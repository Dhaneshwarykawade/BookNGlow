import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { auth, db } from "../Firebase";
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  onSnapshot,
  getDocs,
} from "firebase/firestore";
import Navbar from "./Navbar";
import {
  User,
  Mail,
  Calendar,
  Edit3,
  Save,
  DollarSign,
  Users,
  Scissors,
  BarChart,
} from "lucide-react";

export default function AdminProfile() {
  const [admin, setAdmin] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", role: "Admin" });

  useEffect(() => {
    const fetchData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      // Fetch admin data
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const data = userSnap.data();
        setAdmin({ id: user.uid, ...data });
        setForm({
          name: data.name || "Admin",
          email: data.email || user.email,
          role: "Admin",
        });
      }

      // Fetch all users once
      const userSnapAll = await getDocs(collection(db, "users"));
      setUsers(userSnapAll.docs.map((doc) => doc.data()));
    };

    fetchData();

    // Live bookings update
    const unsub = onSnapshot(collection(db, "bookings"), (snapshot) => {
      setBookings(snapshot.docs.map((doc) => doc.data()));
    });

    return () => unsub();
  }, []);

  const handleSave = async () => {
    if (!admin) return;
    await updateDoc(doc(db, "users", admin.id), { name: form.name });
    setAdmin({ ...admin, name: form.name });
    setEditMode(false);
    alert("✅ Profile updated successfully!");
  };

  const totalRevenue = bookings.reduce(
    (sum, b) => sum + (b.servicePrice || 0),
    0
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white">
      <Navbar />

      {/* Welcome Banner */}
      <motion.div
        className="text-center py-5 mt-20 bg-gradient-to-r from-pink-500 via-amber-400 to-pink-500 text-black font-semibold rounded-xl shadow-lg mx-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Welcome back, {form.name}! 💅 You’re glowing brighter than ever!
      </motion.div>

      <div className="max-w-6xl mx-auto p-8">
        <motion.h1
          className="text-5xl font-extrabold text-center mb-10 bg-gradient-to-r from-pink-400 to-amber-400 bg-clip-text text-transparent"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Admin Profile 👑
        </motion.h1>

        {admin ? (
          <motion.div
            className="relative bg-gray-900 bg-opacity-70 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-gray-800 overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {/* Glow Layer */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-pink-500/10 via-amber-400/10 to-pink-500/10 blur-xl" />
            <div className="relative z-10">
              {/* Profile Header */}
              <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                <motion.img
                  src={
                    admin.profilePic ||
                    "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                  }
                  alt="Admin Avatar"
                  className="w-32 h-32 rounded-full border-4 border-pink-400 shadow-lg"
                  whileHover={{ scale: 1.05 }}
                />

                <div className="flex-1">
                  {editMode ? (
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      className="text-3xl font-bold bg-transparent border-b-2 border-amber-400 focus:outline-none w-full"
                    />
                  ) : (
                    <h2 className="text-3xl font-bold text-amber-400">
                      {form.name}
                    </h2>
                  )}
                  <p className="text-gray-400 flex items-center gap-2 mt-2">
                    <Mail size={18} /> {form.email}
                  </p>
                  <p className="text-gray-400 flex items-center gap-2">
                    <User size={18} /> {form.role}
                  </p>
                  <p className="text-gray-500 flex items-center gap-2">
                    <Calendar size={18} /> Joined:{" "}
                    {admin?.createdAt?.toDate
                      ? admin.createdAt
                          .toDate()
                          .toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                      : "N/A"}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-4">
                    {editMode ? (
                      <button
                        onClick={handleSave}
                        className="bg-gradient-to-r from-green-500 to-emerald-400 text-gray-900 px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition flex items-center gap-2"
                      >
                        <Save size={18} /> Save Changes
                      </button>
                    ) : (
                      <button
                        onClick={() => setEditMode(true)}
                        className="bg-gradient-to-r from-pink-500 to-amber-400 text-gray-900 px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition flex items-center gap-2"
                      >
                        <Edit3 size={18} /> Edit Profile
                      </button>
                    )}
                    <button
                      onClick={() => (window.location.href = "/admin/analytics")}
                      className="bg-gradient-to-r from-blue-500 to-cyan-400 text-gray-900 px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition flex items-center gap-2"
                    >
                      <BarChart size={18} /> View Analytics
                    </button>
                  </div>
                </div>
              </div>

              {/* Stats Section */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-10">
                {[
                  {
                    label: "Total Users",
                    value: users.length,
                    icon: <Users size={28} />,
                    color: "from-blue-500 to-cyan-400",
                  },
                  {
                    label: "Total Bookings",
                    value: bookings.length,
                    icon: <Scissors size={28} />,
                    color: "from-pink-500 to-rose-400",
                  },
                  {
                    label: "Total Revenue",
                    value: `₹${totalRevenue}`,
                    icon: <DollarSign size={28} />,
                    color: "from-amber-400 to-yellow-300",
                  },
                ].map((stat, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.05 }}
                    className={`bg-gradient-to-br ${stat.color} p-[2px] rounded-2xl`}
                  >
                    <div className="bg-gray-900 rounded-2xl p-6 flex flex-col items-center">
                      <div className="text-3xl mb-2">{stat.icon}</div>
                      <h3 className="text-lg font-semibold text-gray-300">
                        {stat.label}
                      </h3>
                      <p className="text-2xl font-bold text-white mt-1">
                        {stat.value}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Recent Bookings */}
              <div className="mt-12">
                <h3 className="text-2xl font-bold mb-4 text-amber-400">
                  Recent Bookings
                </h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-gray-800 rounded-xl overflow-hidden">
                    <thead>
                      <tr className="bg-gray-700 text-gray-300 text-left">
                        <th className="p-3">Customer</th>
                        <th className="p-3">Service</th>
                        <th className="p-3">Price</th>
                        <th className="p-3">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.slice(0, 5).map((b, i) => (
                        <tr
                          key={i}
                          className="border-b border-gray-700 hover:bg-gray-700/40 transition"
                        >
                          <td className="p-3">{b.userName || "Guest"}</td>
                          <td className="p-3">{b.serviceName}</td>
                          <td className="p-3 text-green-400">
                            ₹{b.servicePrice}
                          </td>
                          <td className="p-3 text-gray-400">
                            {b.date?.toDate
                              ? b.date
                                  .toDate()
                                  .toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  })
                              : "N/A"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <p className="text-center text-pink-400 text-lg mt-10">
            Loading profile...
          </p>
        )}
      </div>
    </div>
  );
}
