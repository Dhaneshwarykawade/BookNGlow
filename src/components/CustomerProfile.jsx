import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { auth, db } from "../Firebase";
import { doc, getDoc, updateDoc, collection, getDocs } from "firebase/firestore";
import Navbar from "./Navbar";
import { User, Mail, Calendar, Edit3, Save, Scissors, Heart } from "lucide-react";

export default function CustomerProfile() {
  const [customer, setCustomer] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({ name: "", email: "" });

  useEffect(() => {
    const fetchCustomerData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      // Fetch user data
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const data = userSnap.data();
        setCustomer({ id: user.uid, ...data });
        setForm({
          name: data.name || "Customer",
          email: data.email || user.email,
        });
      }

      // Fetch customer bookings
      const bookingSnap = await getDocs(collection(db, "bookings"));
      const userBookings = bookingSnap.docs
        .map((d) => d.data())
        .filter((b) => b.userEmail === user.email);
      setBookings(userBookings);
    };

    fetchCustomerData();
  }, []);

  const handleSave = async () => {
    if (!customer) return;
    await updateDoc(doc(db, "users", customer.id), { name: form.name });
    setCustomer({ ...customer, name: form.name });
    setEditMode(false);
    alert("✅ Profile updated successfully!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white flex flex-col">
      {/* Navbar stays fixed on top */}
      <Navbar />

      {/* Content Section (remove extra space under navbar) */}
      <div className="flex-grow max-w-4xl mx-auto px-6 py-10 mt-[6rem]">
        <motion.h1
          className="text-5xl font-extrabold text-center mb-10 bg-gradient-to-r from-pink-400 to-amber-400 bg-clip-text text-transparent"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          My Profile 💇‍♀️
        </motion.h1>

        {customer ? (
          <motion.div
            className="bg-gray-900 bg-opacity-70 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-gray-800"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {/* Profile Header */}
            <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
              <motion.img
                src={
                  customer.profilePic ||
                  "https://cdn-icons-png.flaticon.com/512/1946/1946429.png"
                }
                alt="Customer Avatar"
                className="w-32 h-32 rounded-full border-4 border-pink-400 shadow-lg"
                whileHover={{ scale: 1.05 }}
              />

              <div className="flex-1">
                {editMode ? (
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                <p className="text-gray-500 flex items-center gap-2">
                  <Calendar size={18} /> Joined:{" "}
                  {customer.createdAt?.seconds
                    ? new Date(
                        customer.createdAt.seconds * 1000
                      ).toLocaleDateString()
                    : "N/A"}
                </p>

                <div className="mt-4">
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
                </div>
              </div>
            </div>

            {/* Booking Summary */}
            <div className="mt-10">
              <h3 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <Scissors size={24} /> My Recent Bookings
              </h3>

              {bookings.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {bookings.slice(0, 4).map((b, i) => (
                    <div
                      key={i}
                      className="bg-gray-800 rounded-xl p-4 border border-gray-700 hover:border-pink-400 transition-all"
                    >
                      <h4 className="font-semibold text-amber-400">
                        {b.serviceName}
                      </h4>
                      <p className="text-gray-400 text-sm">
                        ₹{b.servicePrice} • {b.date} at {b.time}
                      </p>
                      <p
                        className={`mt-1 text-sm font-semibold ${
                          b.status === "completed"
                            ? "text-green-400"
                            : "text-pink-400"
                        }`}
                      >
                        Status: {b.status}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 italic">
                  No bookings yet. Book your first service today! 💅
                </p>
              )}
            </div>

            {/* Points Section */}
            <div className="mt-10 flex items-center justify-center gap-4">
              <Heart className="text-pink-400" size={28} />
              <p className="text-lg">
                You’ve earned{" "}
                <span className="text-amber-400 font-bold">
                  {customer.points || 0}
                </span>{" "}
                Glow Points ✨
              </p>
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
