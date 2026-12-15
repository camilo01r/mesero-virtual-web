/**
 * Pantalla de bienvenida. Al escanear el QR de la mesa se abre /?qr=MV-QR-0004
 * y la mesa queda preseleccionada para el checkout.
 */
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Logo from '../components/Logo';
import { api } from '../services/api';
import { useCarrito } from '../context/CarritoContext';

export default function Inicio() {
  const [parametros] = useSearchParams();
  const { checkout, actualizarCheckout } = useCarrito();
  const [mensajeQr, setMensajeQr] = useState('');
  const codigoQr = parametros.get('qr');

  useEffect(() => {
    if (!codigoQr) return;
    api.obtenerMesaPorQr(codigoQr)
      .then(({ mesa }) => actualizarCheckout({ mesa: mesa.numero }))
      .catch(() => setMensajeQr('El código QR no es válido. Podrás elegir la mesa al pagar.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codigoQr]);

  return (
    <div className="app">
      <main id="main" className="content content--center">
        <div className="center">
          <Logo />
          <p className="brand h1">Mesero Virtual</p>
          <p className="muted mt-8">Consulta la carta, pide y paga desde tu mesa, sin esperas.</p>
        </div>
        <p className="qr-note mt-24">
          <span aria-hidden="true" style={{ fontSize: '1.6rem' }}>📱</span>
          <span>
            {mensajeQr || (checkout.mesa
              ? <>Escaneaste el código QR de la <strong>mesa {checkout.mesa}</strong>. ¿Cómo deseas continuar?</>
              : 'Bienvenido. ¿Cómo deseas continuar?')}
          </span>
        </p>
        <nav className="hero-actions" aria-label="Opciones de ingreso">
          <Link className="btn btn--primary" to="/login">Iniciar sesión</Link>
          <Link className="btn btn--outline" to="/registro">Crear cuenta</Link>
          <Link className="btn btn--ghost" to="/carta">Continuar como invitado</Link>
        </nav>
        <p className="center muted mt-24" style={{ fontSize: '.75rem' }}>
          ¿Eres del restaurante? <Link to="/login?rol=admin">Ingreso administrador</Link>
        </p>
      </main>
    </div>
  );
}
