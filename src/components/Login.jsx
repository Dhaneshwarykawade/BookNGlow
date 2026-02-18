import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { auth, db, googleProvider } from "../Firebase";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(""); // ✅ FIXED: Added role state
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Auto-detect role from URL (like /login?role=admin)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const selectedRole = params.get("role");
    if (selectedRole) setRole(selectedRole);
  }, [location]);

  // 🔹 Email & Password Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!role) {
      setError("Please select a role (Customer or Admin)");
      return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 🔹 Fetch role from Firestore
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();

        if (userData.role !== role) {
          setError(`This account is not registered as ${role}.`);
          return;
        }

        if (role === "admin") {
          navigate("/admin-dashboard");
        } else {
          navigate("/dashboard");
        }
      } else {
        setError("User not found in database");
      }
    } catch (err) {
      console.error(err);
      setError("Invalid email or password");
    }
  };

  // 🔹 Google Login
  const handleGoogleLogin = async () => {
    setError("");

    if (!role) {
      setError("Please select a role (Customer or Admin)");
      return;
    }

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        // Create new user record with selected role
        await setDoc(userRef, {
          name: user.displayName || "Google User",
          email: user.email,
          role,
          createdAt: new Date(),
        });
      }

      // Redirect based on role
      const userData = (await getDoc(userRef)).data();
      if (userData.role === "admin") {
        navigate("/admin-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      console.error(err);
      setError("Google login failed");
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl w-96">
        <h2 className="text-3xl font-bold text-amber-400 text-center mb-6">BookNGlow ✨</h2>
        <h3 className="text-lg font-semibold text-center mb-4 text-pink-300">Welcome Back!</h3>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            required
          />

          {/* 🔹 Role Selection */}
          <div className="flex justify-between items-center text-gray-300">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="customer"
                checked={role === "customer"}
                onChange={() => setRole("customer")}
              />
              Customer
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="admin"
                checked={role === "admin"}
                onChange={() => setRole("admin")}
              />
              Admin
            </label>
          </div>

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}

          <button
            type="submit"
            className="w-full bg-amber-400 text-gray-900 py-2 rounded-lg font-semibold hover:bg-amber-300 transition"
          >
            Login
          </button>
        </form>

        <button
          onClick={handleGoogleLogin}
          className="w-full mt-3 bg-white text-gray-900 py-2 rounded-lg font-semibold hover:bg-gray-200 transition"
        >
          Continue with Google
        </button>

        <p className="text-center mt-4 text-sm text-gray-400">
          Don’t have an account?{" "}
          <Link to="/register" className="text-pink-400 hover:text-pink-300">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
