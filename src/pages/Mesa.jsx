/** Checkout paso 1: elegir la mesa. Las mesas ocupadas se deshabilitan. */
import { Navigate, useNavigate } from 'react-router-dom';
import BarraSuperior from '../components/BarraSuperior';
import Cargando from '../components/Cargando';
import PasosCheckout from '../components/PasosCheckout';
import { useCarrito } from '../context/CarritoContext';
import useConsulta from '../hooks/useConsulta';
import { api } from '../services/api';

export default function Mesa() {
  const navegar = useNavigate();
  const { items, checkout, actualizarCheckout } = useCarrito();
  const { datos, cargando, error } = useConsulta(() => api.listarMesas(), []);

  if (items.length === 0 && !checkout.codigoPendiente) return <Navigate to="/carrito" replace />;

  return (
    <div className="app">
      <BarraSuperior titulo="Checkout" />
      <main id="main" className="content">
        <PasosCheckout paso={1} />
        {cargando && <Cargando texto="Consultando mesas…" />}
        {error && <div className="empty" role="alert">{error.message}</div>}
        {datos && (
          <div className="tables" role="group" aria-label="Mesas del restaurante">
            {datos.mesas.filter((m) => m.estado !== 'INACTIVA').map((m) => {
              const elegida = checkout.mesa === m.numero;
              // La mesa del QR se permite aunque figure ocupada (el cliente está sentado ahí)
              const ocupada = m.estado === 'OCUPADA' && !elegida;
              return (
                <button key={m.idMesa} type="button" className="table-btn" disabled={ocupada} aria-pressed={elegida}
                  aria-label={`Mesa ${m.numero}, ${ocupada ? 'ocupada' : elegida ? 'seleccionada' : 'disponible'}`}
                  onClick={() => actualizarCheckout({ mesa: m.numero })}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M7 3v9h10V3M5 12h14M7 12v9M17 12v9" /></svg>
                  Mesa {m.numero}<span className="state">{ocupada ? 'Ocupada' : elegida ? 'Elegida' : 'Libre'}</span>
                </button>
              );
            })}
          </div>
        )}
        <div className="legend"><span><i className="sw sw--sel" />Seleccionada</span><span><i className="sw" />Disponible</span><span><i className="sw sw--oc" />Ocupada (no disponible)</span></div>
        <label className="field mt-24" htmlFor="obs">
          <span style={{ fontWeight: 700, fontSize: '.85rem' }}>Observaciones para la cocina (opcional)</span>
          <textarea className="input" id="obs" rows="2" maxLength={200} placeholder="Ej. hamburguesa sin cebolla"
            value={checkout.observacion} onChange={(e) => actualizarCheckout({ observacion: e.target.value })} />
          <span className="hint">{checkout.observacion.length}/200 caracteres</span>
        </label>
      </main>
      <div className="bottom-bar">
        <button type="button" className="btn btn--primary" disabled={!checkout.mesa} onClick={() => navegar('/checkout/pago')}>Continuar</button>
      </div>
    </div>
  );
}
