/** Pantalla de error cuando la pasarela rechaza el pago. */
import { Link } from 'react-router-dom';
import BarraSuperior from '../components/BarraSuperior';

export default function PagoRechazado() {
  return (
    <div className="app">
      <BarraSuperior titulo="Pago" mostrarAtras={false} inicio={<span className="icon-btn icon-btn--placeholder" />} />
      <main id="main" className="content content--center center">
        <div className="status-icon status-icon--err" aria-hidden="true">✕</div>
        <h2 className="h1">Pago rechazado</h2>
        <p className="muted mt-8">Tu banco no aprobó la transacción. Tu pedido está guardado: intenta con otra tarjeta o elige otro método.</p>
        <div className="hero-actions">
          <Link className="btn btn--primary" to="/checkout/pago">Intentar de nuevo</Link>
          <Link className="btn btn--outline" to="/carta">Volver a la carta</Link>
        </div>
      </main>
    </div>
  );
}
