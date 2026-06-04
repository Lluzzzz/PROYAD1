import { Navigate } from "react-router-dom";
import { getCurrentRole } from "../services/authService";
import { roleHomeMap } from "../config/appConfig";

function RoleRoute({ roles, children }) {
  const rol = getCurrentRole();

  if (!roles.includes(rol)) {
    return <Navigate to={roleHomeMap[rol] || "/login"} replace />;
  }

  return children;
}

export default RoleRoute;
