/**
 * Tarjeta de un producto en la carta (R2).
 * Si el producto está agotado lo indica con color, ícono y texto (accesibilidad).
 */
import { Link } from 'react-router-dom';
import { formatearPesos, obtenerIcono } from '../utils/formato';

export default function TarjetaProducto({ producto, alAgregar }) {
  const agotado = producto.stock <= 0;
  const enlace = `/producto/${producto.idProducto}`;
  return (
    <article className={`product-card${agotado ? ' is-soldout' : ''}`}>
      {agotado && <span className="soldout-tag">⊘ AGOTADO</span>}
      <Link className="product-card__media" to={enlace} role="img" aria-label={producto.nombre}>
        {obtenerIcono(producto)}
      </Link>
      <div className="product-card__body">
        <Link className="product-card__name" to={enlace}>{producto.nombre}</Link>
        <div className="product-card__row">
          {agotado
            ? <span className="muted" style={{ fontSize: '.8rem' }}>Agotado</span>
            : <span className="price">{formatearPesos(producto.precio)}</span>}
          {!agotado && (
            <button type="button" className="add-btn" aria-label={`Agregar ${producto.nombre} al carrito`} onClick={() => alAgregar(producto)}>+</button>
          )}
        </div>
      </div>
    </article>
  );
}
