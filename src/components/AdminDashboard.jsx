import { useEffect, useState } from "react";
import { db } from "../Firebase";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import Navbar from "./Navbar";
import { Bar } from "react-chartjs-2";
import { motion } from "framer-motion";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function AdminDashboard() {
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const bookingSnap = await getDocs(collection(db, "bookings"));
      const userSnap = await getDocs(collection(db, "users"));

      const bookingData = bookingSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const userData = userSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setBookings(bookingData);
      setUsers(userData);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleStatusChange = async (id, status) => {
    await updateDoc(doc(db, "bookings", id), { status });
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    );
  };

  // Analytics
  const totalRevenue = bookings.reduce((sum, b) => sum + b.servicePrice, 0);
  const serviceCount = {};
  bookings.forEach((b) => {
    serviceCount[b.serviceName] = (serviceCount[b.serviceName] || 0) + 1;
  });

  const chartData = {
    labels: Object.keys(serviceCount),
    datasets: [
      {
        label: "Bookings per Service",
        data: Object.values(serviceCount),
        backgroundColor: [
          "#f9a8d4",
          "#fcd34d",
          "#60a5fa",
          "#a78bfa",
          "#f87171",
        ],
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white">
      <Navbar />

      <div className="p-8">
        <motion.h1
          className="text-5xl font-extrabold text-center mb-10 bg-gradient-to-r from-pink-400 to-amber-400 bg-clip-text text-transparent"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Admin Dashboard 💼
        </motion.h1>

        {loading ? (
          <p className="text-center text-pink-400 text-lg animate-pulse">
            Loading data...
          </p>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
              {[
                {
                  title: "Total Bookings",
                  value: bookings.length,
                  color: "from-pink-500 to-pink-300",
                  icon: "💇",
                },
                {
                  title: "Total Revenue",
                  value: `₹${totalRevenue}`,
                  color: "from-amber-400 to-yellow-300",
                  icon: "💰",
                },
                {
                  title: "Unique Customers",
                  value: new Set(bookings.map((b) => b.userEmail)).size,
                  color: "from-blue-400 to-indigo-300",
                  icon: "🧍‍♀️",
                },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  className={`bg-gradient-to-br ${stat.color} p-[2px] rounded-2xl shadow-xl`}
                >
                  <div className="bg-gray-900 rounded-2xl p-6 text-center">
                    <p className="text-4xl mb-2">{stat.icon}</p>
                    <h2 className="text-xl font-semibold text-gray-300">
                      {stat.title}
                    </h2>
                    <p className="text-3xl font-bold text-white mt-2">
                      {stat.value}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Bar Chart */}
            <motion.div
              className="bg-gray-900 bg-opacity-60 backdrop-blur-md p-6 rounded-2xl mb-12 shadow-lg border border-gray-800"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <h3 className="text-2xl text-center font-semibold text-amber-400 mb-6">
                📊 Service Popularity
              </h3>
              <Bar data={chartData} />
            </motion.div>

            {/* Bookings Table */}
            <motion.div
              className="overflow-x-auto bg-gray-900 bg-opacity-70 backdrop-blur-lg rounded-2xl shadow-lg p-4 border border-gray-800"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <h3 className="text-2xl font-bold text-pink-400 mb-4">
                ✂️ Recent Bookings
              </h3>
              <table className="min-w-full text-left">
                <thead>
                  <tr className="border-b border-gray-700 text-amber-400">
                    <th className="px-4 py-2">Customer</th>
                    <th className="px-4 py-2">Service</th>
                    <th className="px-4 py-2">Date</th>
                    <th className="px-4 py-2">Time</th>
                    <th className="px-4 py-2">Price</th>
                    <th className="px-4 py-2">Status</th>
                    <th className="px-4 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr
                      key={b.id}
                      className="border-b border-gray-800 hover:bg-gray-800/50 transition"
                    >
                      <td className="px-4 py-2">{b.userEmail}</td>
                      <td className="px-4 py-2 text-pink-400 font-semibold">
                        {b.serviceName}
                      </td>
                      <td className="px-4 py-2">{b.date}</td>
                      <td className="px-4 py-2">{b.time}</td>
                      <td className="px-4 py-2">₹{b.servicePrice}</td>
                      <td
                        className={`px-4 py-2 font-semibold ${
                          b.status === "approved"
                            ? "text-green-400"
                            : b.status === "rejected"
                            ? "text-red-400"
                            : "text-yellow-400"
                        }`}
                      >
                        {b.status || "Pending"}
                      </td>
                      <td className="px-4 py-2 text-center">
                        <button
                          onClick={() => handleStatusChange(b.id, "approved")}
                          className="bg-green-500/90 px-3 py-1 rounded-lg text-white mr-2 hover:bg-green-400 transition"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleStatusChange(b.id, "rejected")}
                          className="bg-red-500/90 px-3 py-1 rounded-lg text-white hover:bg-red-400 transition"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>

            {/* Loyal Customers */}
            <motion.div
              className="mt-12 bg-gray-900 bg-opacity-70 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-gray-800"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <h2 className="text-2xl text-amber-400 font-bold mb-4">
                🌟 Top Loyal Customers
              </h2>
              <table className="min-w-full text-left">
                <thead>
                  <tr className="border-b border-gray-700 text-pink-400">
                    <th className="px-4 py-2">Customer Email</th>
                    <th className="px-4 py-2">Loyalty Points</th>
                  </tr>
                </thead>
                <tbody>
                  {users
                    .sort((a, b) => b.points - a.points)
                    .slice(0, 5)
                    .map((u) => (
                      <tr
                        key={u.id}
                        className="border-b border-gray-800 hover:bg-gray-800/50"
                      >
                        <td className="px-4 py-2">{u.email}</td>
                        <td className="px-4 py-2 text-amber-400 font-semibold">
                          {u.points || 0}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
