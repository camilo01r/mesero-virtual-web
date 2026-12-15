/** Menú lateral y estructura común de las pantallas del panel del restaurante (R4). */
import { NavLink, useNavigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';

export default function MenuAdmin({ children }) {
  const { usuario, cerrarSesion } = useSesion();
  const navegar = useNavigate();
  const salir = () => { cerrarSesion(); navegar('/'); };
  return (
    <div className="admin">
      <aside className="sidebar" aria-label="Menú del administrador">
        <p className="brand sidebar__brand">Mesero Virtual</p>
        <p className="sidebar__role">{usuario.nombres} · {usuario.rol === 'COCINA' ? 'Cocina' : 'Administrador'}</p>
        <nav>
          <ul>
            <li><NavLink to="/admin" end>📊 Resumen y pedidos</NavLink></li>
            {usuario.rol === 'ADMINISTRADOR' && <li><NavLink to="/admin/producto/nuevo">➕ Nuevo producto</NavLink></li>}
            <li><NavLink to="/carta">📱 Ver app del cliente</NavLink></li>
          </ul>
        </nav>
        <button type="button" className="sidebar__out link-btn" onClick={salir}>Cerrar sesión</button>
      </aside>
      <main id="main" className="admin__main">{children}</main>
    </div>
  );
}
