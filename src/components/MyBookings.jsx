import { useEffect, useState } from "react";
import { db, auth } from "../Firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import Navbar from "./Navbar";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;

        const q = query(collection(db, "bookings"), where("userId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setBookings(data);
      } catch (err) {
        console.error("Error fetching bookings:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Navbar />
      <section className="p-8">
        <h1 className="text-3xl font-bold text-amber-400 mb-6 text-center">
          My Appointments 💅
        </h1>

        {loading ? (
          <p className="text-center text-pink-400">Loading your bookings...</p>
        ) : bookings.length === 0 ? (
          <p className="text-center text-gray-400">No bookings found 😢</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-gray-800 rounded-xl p-5 shadow-lg border border-gray-700 hover:scale-105 transition"
              >
                <h2 className="text-xl font-bold text-pink-400">{b.serviceName}</h2>
                <p className="text-gray-300 mt-1">Date: {b.date}</p>
                <p className="text-gray-300">Time: {b.time}</p>
                <p className="text-amber-400 font-semibold mt-2">₹{b.servicePrice}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
