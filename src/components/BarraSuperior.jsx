/**
 * Barra superior de las pantallas del cliente.
 * Props: titulo, mostrarAtras (botón volver), acciones (elementos a la derecha).
 */
import { useNavigate } from 'react-router-dom';

export default function BarraSuperior({ titulo, mostrarAtras = true, alineadoIzquierda = false, inicio, acciones }) {
  const navegar = useNavigate();
  return (
    <header className="topbar">
      {inicio}
      {mostrarAtras && !inicio && (
        <button type="button" className="icon-btn" aria-label="Volver" onClick={() => navegar(-1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
      )}
      <h1 className={`topbar__title${alineadoIzquierda ? ' topbar__title--left' : ''}`}>{titulo}</h1>
      {acciones || <span className="icon-btn icon-btn--placeholder" />}
    </header>
  );
}
