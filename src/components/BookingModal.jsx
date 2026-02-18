import { useState } from "react";
import { db, auth } from "../Firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

export default function BookingModal({ service, onClose, onConfirm }) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    const user = auth.currentUser;
    if (!user) throw new Error("Not logged in");

    // 1️⃣ Add booking
    const bookingData = {
      userId: user.uid,
      userEmail: user.email,
      serviceName: service.name,
      servicePrice: service.price,
      date,
      time,
      status: "pending",
      createdAt: serverTimestamp(),
    };
    await addDoc(collection(db, "bookings"), bookingData);

    // 2️⃣ Calculate loyalty points (e.g., 1 point per ₹100)
    const earnedPoints = Math.floor(service.price / 100);

    // 3️⃣ Update user's points in Firestore
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const currentPoints = userSnap.data().points || 0;
      await updateDoc(userRef, {
        points: currentPoints + earnedPoints,
      });
    } else {
      await setDoc(userRef, {
        email: user.email,
        points: earnedPoints,
      });
    }

    alert(`🎉 Booking confirmed! You earned ${earnedPoints} Glow Points ✨`);
    onClose();
  } catch (err) {
    console.error("Booking failed:", err);
    alert("Something went wrong while booking. Try again!");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
      <div className="bg-gray-900 text-white p-6 rounded-2xl w-96 shadow-2xl border border-gray-700">
        <h2 className="text-2xl font-bold text-amber-400 mb-4 text-center">
          Book {service.name}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-sm text-gray-400">Select Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-gray-800 rounded-lg w-full px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-pink-400"
              required
            />
          </div>

          <div>
            <label className="text-sm text-gray-400">Select Time</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="bg-gray-800 rounded-lg w-full px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-pink-400"
              required
            />
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-700 px-4 py-2 rounded-lg hover:bg-gray-600 transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-amber-400 to-pink-500 text-gray-900 px-5 py-2 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? "Booking..." : "Confirm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
