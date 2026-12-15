/** Checkout paso 3: confirmación con el código del pedido. */
import { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import BarraSuperior from '../components/BarraSuperior';
import PasosCheckout from '../components/PasosCheckout';
import { useCarrito } from '../context/CarritoContext';
import { formatearPesos } from '../utils/formato';

export default function Confirmacion() {
  const { state: resumen } = useLocation();
  const { actualizarCheckout } = useCarrito();

  // El pedido ya quedó pagado: se limpia el checkout para el próximo pedido
  useEffect(() => {
    if (resumen) actualizarCheckout({ codigoPendiente: null, totalPendiente: null, observacion: '', ultimoPedido: resumen.codigo });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!resumen) return <Navigate to="/carta" replace />;
  return (
    <div className="app">
      <BarraSuperior titulo="Confirmación" mostrarAtras={false} inicio={<span className="icon-btn icon-btn--placeholder" />} />
      <main id="main" className="content center">
        <PasosCheckout paso={3} />
        <div className="status-icon status-icon--ok mt-24" aria-hidden="true">✓</div>
        <h2 className="h1">¡Pedido enviado!</h2>
        <p className="muted mt-8">
          {resumen.estadoPago === 'APROBADO' ? 'Pago aprobado. ' : 'Pagarás en caja. '}Tu pedido ya está en la cocina.
        </p>
        <p className="mt-16 muted">Código del pedido</p>
        <p className="order-code">{resumen.codigo}</p>
        <dl className="summary" style={{ textAlign: 'left' }}>
          <div><dt>Mesa</dt><dd>{resumen.mesa}</dd></div>
          <div><dt>Método de pago</dt><dd>{resumen.metodo}</dd></div>
          <div><dt>Total</dt><dd className="price">{formatearPesos(resumen.total)}</dd></div>
        </dl>
        <div className="hero-actions">
          <Link className="btn btn--primary" to={`/pedido/${resumen.codigo}`}>Ver estado del pedido</Link>
          <Link className="btn btn--outline" to="/carta">Volver a la carta</Link>
        </div>
      </main>
    </div>
  );
}
