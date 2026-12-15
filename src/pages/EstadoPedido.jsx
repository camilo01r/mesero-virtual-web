/**
 * Seguimiento del pedido: consulta la API cada 5 segundos y avisa
 * cuando la cocina cambia el estado.
 */
import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import BarraSuperior from '../components/BarraSuperior';
import Cargando from '../components/Cargando';
import { useAviso } from '../context/AvisoContext';
import useConsulta from '../hooks/useConsulta';
import { api } from '../services/api';
import { ESTADOS_PEDIDO, formatearPesos, obtenerIcono } from '../utils/formato';

const LINEA_TIEMPO = [
  { clave: 'PENDIENTE', titulo: 'Pedido recibido', texto: 'El restaurante recibió tu pedido.' },
  { clave: 'EN_PREPARACION', titulo: 'En preparación', texto: 'La cocina está preparando tus productos.' },
  { clave: 'LISTO', titulo: 'Listo para servir', texto: 'Tu pedido va camino a tu mesa.' },
  { clave: 'ENTREGADO', titulo: 'Entregado', texto: '¡Buen provecho!' }
];
const INTERVALO_MS = 5000;

export default function EstadoPedido() {
  const { codigo } = useParams();
  const mostrarAviso = useAviso();
  const { datos, cargando, error, recargar } = useConsulta(() => api.obtenerPedido(codigo), [codigo]);
  const estadoAnterior = useRef(null);

  // Consulta periódica (simula la notificación en tiempo real)
  useEffect(() => {
    const temporizador = setInterval(recargar, INTERVALO_MS);
    return () => clearInterval(temporizador);
  }, [recargar]);

  // Aviso cuando el estado cambia
  const estadoActual = datos?.pedido.estado;
  useEffect(() => {
    if (estadoAnterior.current && estadoActual && estadoAnterior.current !== estadoActual) {
      mostrarAviso(`Tu pedido está: ${ESTADOS_PEDIDO[estadoActual]}`);
    }
    estadoAnterior.current = estadoActual;
  }, [estadoActual, mostrarAviso]);

  if (cargando) return <div className="app"><Cargando /></div>;
  if (error) {
    return (
      <div className="app"><BarraSuperior titulo="Mi pedido" />
        <main className="content"><div className="empty" role="alert">{error.message}</div></main></div>
    );
  }

  const { pedido } = datos;
  const indice = LINEA_TIEMPO.findIndex((e) => e.clave === pedido.estado);
  return (
    <div className="app">
      <BarraSuperior titulo="Mi pedido" />
      <main id="main" className="content">
        <p className="muted">Pedido</p>
        <p className="order-code">{pedido.codigo}</p>
        <p className="muted">Mesa {pedido.mesa} · {pedido.pago ? `${pedido.pago.metodo} (${pedido.pago.estado.toLowerCase()})` : 'Sin pago'}</p>
        {pedido.estado === 'CANCELADO'
          ? <p className="error-msg mt-16" role="alert">Este pedido fue cancelado.</p>
          : (
            <ol className="timeline" aria-live="polite">
              {LINEA_TIEMPO.map((paso, i) => {
                const hecho = i < indice || pedido.estado === 'ENTREGADO';
                return (
                  <li key={paso.clave} className={hecho ? 'done' : i === indice ? 'current' : ''}>
                    <span className="dot" aria-hidden="true">{hecho ? '✓' : i + 1}</span>
                    <div><strong>{paso.titulo}</strong><span className="muted">{paso.texto}</span>{i === indice && <span className="sr-only"> (estado actual)</span>}</div>
                  </li>
                );
              })}
            </ol>
          )}
        <h2 className="h2 mt-16">Resumen</h2>
        <ul className="cart-list mt-8">
          {pedido.detalle.map((item) => (
            <li key={item.idProducto} className="cart-item">
              <div className="cart-item__thumb" aria-hidden="true">{obtenerIcono(item)}</div>
              <div><p className="cart-item__name">{item.nombre}</p><p className="cart-item__unit">{item.cantidad} × {formatearPesos(item.precioUnitario)}</p></div>
              <span className="price">{formatearPesos(item.subtotal)}</span>
            </li>
          ))}
        </ul>
        <div className="total-row mt-16"><span>Total</span><span className="price">{formatearPesos(pedido.total)}</span></div>
        <Link className="btn btn--outline mt-24" to="/carta">Pedir algo más</Link>
      </main>
    </div>
  );
}
