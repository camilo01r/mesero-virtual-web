/**
 * Protege las rutas del panel: si el usuario no tiene uno de los roles
 * permitidos lo envía al inicio de sesión.
 */
import { Navigate, useLocation } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';

export default function RutaProtegida({ roles, children }) {
  const { usuario } = useSesion();
  const ubicacion = useLocation();
  if (!usuario || !roles.includes(usuario.rol)) {
    return <Navigate to="/login?rol=admin" replace state={{ desde: ubicacion.pathname }} />;
  }
  return children;
}
