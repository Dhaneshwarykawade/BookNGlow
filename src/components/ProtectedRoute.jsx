import { Navigate } from "react-router-dom";
import { auth, db } from "../Firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const [user, loading] = useAuthState(auth);
  const [role, setRole] = useState(null);
  const [fetchingRole, setFetchingRole] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            setRole(userDoc.data().role);
          } else {
            // Default to "customer" if no record found
            setRole("customer");
          }
        } catch (err) {
          console.error("Error fetching role:", err);
        }
      }
      setFetchingRole(false);
    };

    fetchRole();
  }, [user]);

  // 🔹 Loading states
  if (loading || fetchingRole) {
    return (
      <div className="flex h-screen items-center justify-center text-pink-400 text-xl font-semibold">
        Loading...
      </div>
    );
  }

  // 🔹 Not logged in → Redirect
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 🔹 If adminOnly route but user isn’t admin
  if (adminOnly && role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  // 🔹 Otherwise, show protected content
  return children;
}
