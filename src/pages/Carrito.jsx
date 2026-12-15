/** Carrito de compras (R3): cambiar cantidades, eliminar y ver el subtotal. */
import { Link } from 'react-router-dom';
import BarraSuperior from '../components/BarraSuperior';
import SelectorCantidad from '../components/SelectorCantidad';
import { useAviso } from '../context/AvisoContext';
import { useCarrito } from '../context/CarritoContext';
import { formatearPesos, obtenerIcono } from '../utils/formato';

export default function Carrito() {
  const { items, total, cambiarCantidad, quitar } = useCarrito();
  const mostrarAviso = useAviso();

  function alCambiarCantidad(idProducto, cantidad) {
    const resultado = cambiarCantidad(idProducto, cantidad);
    if (!resultado.ok && resultado.mensaje) mostrarAviso(resultado.mensaje);
  }

  return (
    <div className="app">
      <BarraSuperior titulo="Carrito de compras" />
      <main id="main" className="content">
        {items.length === 0 ? (
          <div className="empty">
            <p style={{ fontSize: '2.4rem' }} aria-hidden="true">🛒</p>
            <p>Tu carrito está vacío.</p>
            <Link className="btn btn--outline mt-16" to="/carta">Ver la carta</Link>
          </div>
        ) : (
          <>
            <ul className="cart-list" aria-label="Productos en el carrito">
              {items.map((item) => (
                <li key={item.idProducto} className="cart-item">
                  <div className="cart-item__thumb" role="img" aria-label={item.nombre}>{obtenerIcono(item)}</div>
                  <div>
                    <p className="cart-item__name">{item.nombre}</p>
                    <p className="cart-item__unit">Unidad: {formatearPesos(item.precio)}</p>
                    <p className="cart-item__sub">Subtotal: {formatearPesos(item.precio * item.cantidad)}</p>
                  </div>
                  <div className="cart-item__side">
                    <SelectorCantidad pequeno valor={item.cantidad} minimo={0} maximo={item.stock}
                      etiqueta={`Cantidad de ${item.nombre}`} alCambiar={(c) => alCambiarCantidad(item.idProducto, c)} />
                    <button type="button" className="link-btn" onClick={() => { quitar(item.idProducto); mostrarAviso('Producto eliminado del carrito'); }}>Eliminar</button>
                  </div>
                </li>
              ))}
            </ul>
            <Link className="btn btn--ghost mt-16" to="/carta">+ Seguir comprando</Link>
          </>
        )}
      </main>
      {items.length > 0 && (
        <div className="bottom-bar">
          <div className="total-row"><span>Subtotal</span><span className="price" aria-live="polite">{formatearPesos(total)}</span></div>
          <Link className="btn btn--primary" to="/checkout/mesa">Proceder al pago</Link>
        </div>
      )}
    </div>
  );
}
