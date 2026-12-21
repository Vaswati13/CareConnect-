import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { doctorAuthApi } from "../../services/api";

function ProtectedDoctorRoute() {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const verifyDoctor = async () => {
      const token = localStorage.getItem("doctorToken");

      if (!token || token === "undefined" || token === "null") {
        localStorage.removeItem("doctorToken");
        localStorage.removeItem("doctorUser");
        setLoading(false);
        return;
      }

      try {
        const response = await doctorAuthApi.getProfile();

        localStorage.setItem(
          "doctorUser",
          JSON.stringify(response.data.doctor)
        );

        setIsAuthenticated(true);
      } catch (error) {
        localStorage.removeItem("doctorToken");
        localStorage.removeItem("doctorUser");
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    verifyDoctor();
  }, []);

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        color: "#6474d8",
        fontSize: "16px"
      }}>
        Verifying doctor account...
      </div>
    );
  }

  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/doctor/login" replace />;
}

export default ProtectedDoctorRoute;