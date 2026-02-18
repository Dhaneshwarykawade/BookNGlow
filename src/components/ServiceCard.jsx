export default function ServiceCard({ name, price, duration, img, tag, onBook }) {
  return (
    <div className="bg-gray-800/70 backdrop-blur-xl p-4 rounded-2xl shadow-lg border border-gray-700 hover:border-pink-400 transition">
      <img
        src={img}
        alt={name}
        className="w-full h-40 object-cover rounded-xl mb-4"
      />
      <div className="flex flex-col space-y-2">
        <h3 className="text-xl font-semibold text-amber-400">{name}</h3>
        <p className="text-gray-400 text-sm">{tag}</p>
        <p className="text-pink-400 text-lg font-bold">₹{price}</p>
        <p className="text-sm text-gray-400">⏱️ {duration}</p>
        <button
          onClick={onBook}
          className="mt-3 w-full bg-gradient-to-r from-pink-500 to-amber-400 text-white py-2 rounded-xl font-semibold hover:opacity-90 transition"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}
