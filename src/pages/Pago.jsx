/**
 * Checkout paso 2: método de pago. Al pagar:
 *  1) crea el pedido en la API (POST /pedidos) si aún no existe,
 *  2) registra el pago (POST /pagos).
 * Si la pasarela rechaza la tarjeta se muestra la pantalla de error.
 */
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import BarraSuperior from '../components/BarraSuperior';
import CampoFormulario from '../components/CampoFormulario';
import PasosCheckout from '../components/PasosCheckout';
import { useCarrito } from '../context/CarritoContext';
import { api } from '../services/api';
import { formatearPesos } from '../utils/formato';
import { esVencimientoValido, formatearTarjeta, formatearVencimiento, pasaLuhn } from '../utils/validaciones';

const METODOS = [
  { id: 1, clave: 'TARJETA', icono: '💳', texto: 'Tarjeta débito / crédito' },
  { id: 2, clave: 'PSE', icono: '🏦', texto: 'PSE — Transferencia' },
  { id: 3, clave: 'EFECTIVO', icono: '💵', texto: 'Efectivo en caja' }
];

function validarTarjeta(tarjeta) {
  const errores = {};
  if (!pasaLuhn(tarjeta.numero)) errores.numero = 'Número de tarjeta no válido';
  if (!esVencimientoValido(tarjeta.vencimiento)) errores.vencimiento = 'Fecha MM/AA vencida o no válida';
  if (!/^\d{3,4}$/.test(tarjeta.cvv)) errores.cvv = '3 o 4 dígitos';
  if (tarjeta.titular.trim().length < 3) errores.titular = 'Escribe el nombre como aparece en la tarjeta';
  return errores;
}

export default function Pago() {
  const navegar = useNavigate();
  const { items, total, vaciar, checkout, actualizarCheckout } = useCarrito();
  const [metodo, setMetodo] = useState(1);
  const [tarjeta, setTarjeta] = useState({ numero: '', vencimiento: '', cvv: '', titular: '' });
  const [errores, setErrores] = useState({});
  const [procesando, setProcesando] = useState(false);

  if (!checkout.mesa || (items.length === 0 && !checkout.codigoPendiente)) return <Navigate to="/checkout/mesa" replace />;
  const totalPagar = checkout.codigoPendiente ? checkout.totalPendiente : total;

  async function alPagar(evento) {
    evento.preventDefault();
    const nuevosErrores = metodo === 1 ? validarTarjeta(tarjeta) : {};
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length) return;

    setProcesando(true);
    try {
      // 1. Crear el pedido (solo la primera vez; si un pago falló se reutiliza)
      let codigo = checkout.codigoPendiente;
      if (!codigo) {
        const { pedido } = await api.crearPedido({
          mesa: checkout.mesa,
          observacion: checkout.observacion || undefined,
          items: items.map((i) => ({ idProducto: i.idProducto, cantidad: i.cantidad }))
        });
        codigo = pedido.codigo;
        actualizarCheckout({ codigoPendiente: codigo, totalPendiente: pedido.total });
        vaciar();
      }
      // 2. Pagar
      const cuerpo = { codigoPedido: codigo, idMetodo: metodo };
      if (metodo === 1) cuerpo.tarjeta = { ...tarjeta, numero: tarjeta.numero.replace(/\s/g, '') };
      const { pago } = await api.pagar(cuerpo);
      // El checkout se limpia en la pantalla de confirmación
      navegar('/checkout/confirmacion', { state: { codigo, mesa: checkout.mesa, metodo: METODOS[metodo - 1].texto, total: pago.monto, estadoPago: pago.estado } });
    } catch (error) {
      if (error.estado === 402) navegar('/pago-rechazado');
      else setErrores({ general: error.detalles.length ? error.detalles.join('. ') : error.message });
    } finally {
      setProcesando(false);
    }
  }

  const campoTarjeta = (nombre, props) => (
    <input className={`input${errores[nombre] ? ' is-invalid' : ''}`} id={nombre} value={tarjeta[nombre]} aria-invalid={Boolean(errores[nombre])}
      aria-describedby={`${nombre}-err`} {...props} />
  );

  return (
    <div className="app">
      <BarraSuperior titulo="Checkout" />
      <main id="main" className="content">
        <PasosCheckout paso={2} />
        {checkout.codigoPendiente && <p className="qr-note">Pedido {checkout.codigoPendiente} registrado. Falta completar el pago.</p>}
        <form id="form-pago" onSubmit={alPagar} noValidate>
          <fieldset className="pay-options" style={{ border: 0 }}>
            <legend className="sr-only">Selecciona el método de pago</legend>
            {METODOS.map((m) => (
              <label key={m.id} className="pay-option">
                <span className="ico" aria-hidden="true">{m.icono}</span> {m.texto}
                <input type="radio" name="metodo" value={m.id} checked={metodo === m.id} onChange={() => setMetodo(m.id)} />
              </label>
            ))}
          </fieldset>
          {metodo === 1 && (
            <div className="card-form form">
              <CampoFormulario id="numero" etiqueta="Número de tarjeta" error={errores.numero}>
                {campoTarjeta('numero', { inputMode: 'numeric', autoComplete: 'cc-number', placeholder: '0000 0000 0000 0000', maxLength: 19,
                  onChange: (e) => setTarjeta({ ...tarjeta, numero: formatearTarjeta(e.target.value) }) })}
              </CampoFormulario>
              <div className="row-2">
                <CampoFormulario id="vencimiento" etiqueta="Vencimiento" error={errores.vencimiento}>
                  {campoTarjeta('vencimiento', { inputMode: 'numeric', autoComplete: 'cc-exp', placeholder: 'MM/AA', maxLength: 5,
                    onChange: (e) => setTarjeta({ ...tarjeta, vencimiento: formatearVencimiento(e.target.value) }) })}
                </CampoFormulario>
                <CampoFormulario id="cvv" etiqueta="CVV" error={errores.cvv}>
                  {campoTarjeta('cvv', { inputMode: 'numeric', autoComplete: 'cc-csc', placeholder: '•••', maxLength: 4,
                    onChange: (e) => setTarjeta({ ...tarjeta, cvv: e.target.value.replace(/\D/g, '') }) })}
                </CampoFormulario>
              </div>
              <CampoFormulario id="titular" etiqueta="Titular" error={errores.titular}>
                {campoTarjeta('titular', { autoComplete: 'cc-name', placeholder: 'Como aparece en la tarjeta', maxLength: 60,
                  onChange: (e) => setTarjeta({ ...tarjeta, titular: e.target.value }) })}
              </CampoFormulario>
              <p className="hint">Prueba: 4242 4242 4242 4242 (aprobada) · 4000 0000 0000 0002 (rechazada)</p>
            </div>
          )}
          {metodo === 2 && <p className="hint mt-16">Serás redirigido al portal de tu banco a través de PSE para autorizar el pago.</p>}
          {metodo === 3 && <p className="hint mt-16">Tu pedido se enviará a cocina y pagarás en la caja al finalizar.</p>}
          {errores.general && <p className="error-msg mt-16" role="alert">{errores.general}</p>}
        </form>
      </main>
      <div className="bottom-bar">
        <div className="total-row"><span>Total a pagar</span><span className="price">{formatearPesos(totalPagar)}</span></div>
        <button className="btn btn--primary" form="form-pago" type="submit" disabled={procesando}>{procesando ? 'Procesando…' : 'Pagar'}</button>
      </div>
    </div>
  );
}
