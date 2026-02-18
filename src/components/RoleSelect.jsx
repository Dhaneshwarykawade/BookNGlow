import { useNavigate } from "react-router-dom";

export default function RoleSelect() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-[#FFF5F7]">
      <h1 className="text-4xl font-bold text-[#C026D3] mb-8">BookNGlow</h1>
      <p className="text-gray-600 mb-6">Select your role to continue</p>

      <div className="flex gap-6">
        <button
          onClick={() => navigate("/login?role=customer")}
          className="px-8 py-3 bg-[#E879F9] hover:bg-[#C026D3] text-white rounded-xl shadow-lg font-medium"
        >
          Customer
        </button>
        <button
          onClick={() => navigate("/login?role=admin")}
          className="px-8 py-3 bg-[#E879F9] hover:bg-[#C026D3] text-white rounded-xl shadow-lg font-medium"
        >
          Admin
        </button>
      </div>
    </div>
  );
}
