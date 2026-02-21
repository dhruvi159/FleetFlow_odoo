import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Vehicles from "./pages/Vehicles";
import Drivers from "./pages/Drivers";
import Trips from "./pages/Trips";
import Maintenance from "./pages/Maintenance";
import FuelLogs from "./pages/FuelLogs";
import DriverSafety from "./pages/DriverSafety";
import Analytics from "./pages/Analytics";
import AuthPage from "./pages/AuthPage";






// Role-based auth guard
const ProtectedRoute = ({
  children,
  allowedRoles
}: {
  children: React.ReactNode,
  allowedRoles?: string[]
}) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/auth" />;
  }

  try {
    const decoded: any = jwtDecode(token);
    const currentTime = Date.now() / 1000;

    // Check if token expired
    if (decoded.exp < currentTime) {
      localStorage.removeItem("token");
      return <Navigate to="/auth" />;
    }

    // Check if role is allowed
    if (allowedRoles && !allowedRoles.includes(decoded.role)) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center bg-background">
          <div className="glass p-12 rounded-[40px] shadow-2xl">
            <h1 className="text-4xl font-black text-foreground mb-4">Access Denied</h1>
            <p className="text-muted-foreground mb-8">You don't have permission to access this module.</p>
            <button
              onClick={() => window.history.back()}
              className="bg-primary text-white px-8 py-3 rounded-2xl font-bold shadow-lg"
            >
              Go Back
            </button>
          </div>
        </div>
      );
    }

    return <>{children}</>;
  } catch (error) {
    localStorage.removeItem("token");
    return <Navigate to="/auth" />;
  }
};

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />

        <Route path="/" element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />

          <Route path="vehicles" element={
            <ProtectedRoute allowedRoles={["admin", "manager", "staff"]}>
              <Vehicles />
            </ProtectedRoute>
          } />

          <Route path="drivers" element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <Drivers />
            </ProtectedRoute>
          } />

          <Route path="trips" element={
            <ProtectedRoute allowedRoles={["admin", "manager", "staff", "driver"]}>
              <Trips />
            </ProtectedRoute>
          } />

          <Route path="maintenance" element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <Maintenance />
            </ProtectedRoute>
          } />

          <Route path="safety" element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <DriverSafety />
            </ProtectedRoute>
          } />


          <Route path="fuel" element={
            <ProtectedRoute allowedRoles={["admin", "manager", "staff"]}>
              <FuelLogs />
            </ProtectedRoute>
          } />

          <Route path="analytics" element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Analytics />
            </ProtectedRoute>
          } />


        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}