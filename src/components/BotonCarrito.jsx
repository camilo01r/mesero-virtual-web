/** Ícono del carrito con la cantidad de productos (badge). */
import { Link } from 'react-router-dom';
import { useCarrito } from '../context/CarritoContext';

export default function BotonCarrito() {
  const { cantidadTotal } = useCarrito();
  return (
    <Link to="/carrito" className="icon-btn" aria-label={`Ver carrito, ${cantidadTotal} productos`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" />
        <path d="M2 3h3l2.7 12.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L22 8H6.2" />
      </svg>
      {cantidadTotal > 0 && <span className="badge">{cantidadTotal}</span>}
    </Link>
  );
}
