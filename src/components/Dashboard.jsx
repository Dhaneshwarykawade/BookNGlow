import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Navbar from "./Navbar";
import ServiceCard from "./ServiceCard";
import BookingModal from "./BookingModal";
import { auth, db } from "../Firebase";
import { addDoc, collection, serverTimestamp, doc, getDoc } from "firebase/firestore";
import { useAuthState } from "react-firebase-hooks/auth";
import img1 from "../assets/img1.jpeg"
import img2 from "../assets/img2.jpeg"
import img3 from "../assets/img3.jpg"
import img4 from "../assets/img4.jpeg"
import img5 from "../assets/img5.webp"
import img6 from "../assets/img6.jpg"
import img7 from "../assets/img7.jpeg"
import img8 from "../assets/img8.webp"
import img9 from "../assets/img9.jpg"
import img10 from "../assets/img10.jpg"
import img11 from "../assets/img11.jpg"
import img12 from "../assets/img12.webp"

export default function Dashboard() {
  const [selectedService, setSelectedService] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [points, setPoints] = useState(0);
  const [user] = useAuthState(auth);

  useEffect(() => {
    const fetchPoints = async () => {
      if (!user) return;
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        setPoints(userSnap.data().points || 0);
      }
    };
    fetchPoints();
  }, [user]);

  const services = [
  {
    id: 1,
    name: "Haircut & Styling",
    price: 499,
    duration: "45 min",
    img: img1,
    tag: "Trending ✨",
  },
  {
    id: 2,
    name: "Facial & Cleanup",
    price: 699,
    duration: "60 min",
    img: img2,
    tag: "Glowing Skin 💫",
  },
  {
    id: 3,
    name: "Manicure & Pedicure",
    price: 899,
    duration: "75 min",
    img: img3,
    tag: "Luxury 💅",
  },
  {
    id: 4,
    name: "Spa & Massage",
    price: 1199,
    duration: "90 min",
    img: img4,
    tag: "Relax & Refresh 🕊️",
  },

  // ⭐ NEW SERVICES ADDED ⭐

  {
    id: 5,
    name: "Hair Spa Treatment",
    price: 799,
    duration: "50 min",
    img: img5,
    tag: "Silky Hair ✨",
  },
  {
    id: 6,
    name: "Bridal Makeup",
    price: 4999,
    duration: "120 min",
    img: img6,
  },
  {
    id: 7,
    name: "Body Polishing",
    price: 1599,
    duration: "80 min",
    img: img7,
    tag: "Smooth Skin ✨",
  },
  {
    id: 8,
    name: "Detan Treatment",
    price: 499,
    duration: "40 min",
    img: img8,
    tag: "Fresh Look 🌤️",
  },
  {
    id: 9,
    name: "Eyebrow & Upper Lip",
    price: 99,
    duration: "15 min",
    img: img9,
    tag: "Quick Touchup ⚡",
  },
  {
    id: 10,
    name: "Full Body Waxing",
    price: 1999,
    duration: "90 min",
    img: img10,
    tag: "Smooth Finish 💫",
  },
  {
    id: 11,
    name: "Hair Coloring",
    price: 1299,
    duration: "70 min",
    img: img11,
    tag: "New Look 🎨",
  },
  {
    id: 12,
    name: "Anti-Acne Facial",
    price: 899,
    duration: "60 min",
    img: img12,
    tag: "Clear Skin 🌿",
  },
];

  const filteredServices = services.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleBooking = async (bookingDetails) => {
    try {
      await addDoc(collection(db, "bookings"), {
        ...bookingDetails,
        userEmail: user.email,
        status: "pending",
        createdAt: serverTimestamp(),
      });
      alert("🎉 Appointment booked successfully!");
      setSelectedService(null);
    } catch (error) {
      console.error("Error booking appointment:", error);
      alert("Something went wrong while booking your appointment.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-pink-900/20 via-gray-900 to-amber-900/10 blur-3xl"></div>

      <Navbar />

      <div className="relative px-8 py-10 z-10">
        <div className="text-center mb-8">
          <p className="text-lg text-pink-400 font-semibold">
            🌟 Your Glow Points: <span className="text-amber-400">{points}</span>
          </p>
          <p className="text-sm text-gray-400">
            Earn 1 point for every ₹100 you spend — redeem for discounts!
          </p>
        </div>

        <h2 className="text-4xl font-extrabold text-center text-amber-400 mb-8 drop-shadow-lg">
          Choose Your Glow Service ✨
        </h2>

        <div className="flex justify-center mb-8">
          <input
            type="text"
            placeholder="Search services..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full max-w-md px-4 py-2 rounded-xl bg-gray-800 text-white border border-gray-700 focus:ring-2 focus:ring-pink-400 outline-none"
          />
        </div>

        <motion.div
          className="mb-10 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-pink-400 font-semibold mb-2">
            🌸 Recommended for You
          </p>
          <p className="text-gray-400 text-sm">
            Based on trending bookings in your area
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {filteredServices.map((s) => (
            <motion.div
              key={s.id}
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <ServiceCard {...s} onBook={() => setSelectedService(s)} />
            </motion.div>
          ))}
        </div>

        <div className="flex justify-center mt-8">
          <button
            onClick={() => alert("Feature coming soon! You'll redeem 50 points for ₹100 off 💰")}
            className="bg-gradient-to-r from-pink-500 to-amber-400 px-4 py-2 rounded-lg font-semibold text-gray-900 hover:opacity-90 transition"
          >
            Redeem Points
          </button>
        </div>

        {selectedService && (
          <BookingModal
            service={selectedService}
            onClose={() => setSelectedService(null)}
            onConfirm={handleBooking}
          />
        )}
      </div>
    </div>
  );
}
