/** Detalle de un producto con selector de cantidad limitado por el stock. */
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BarraSuperior from '../components/BarraSuperior';
import BotonCarrito from '../components/BotonCarrito';
import Cargando from '../components/Cargando';
import SelectorCantidad from '../components/SelectorCantidad';
import { useAviso } from '../context/AvisoContext';
import { useCarrito } from '../context/CarritoContext';
import useConsulta from '../hooks/useConsulta';
import { api } from '../services/api';
import { formatearPesos, obtenerIcono } from '../utils/formato';

export default function DetalleProducto() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { agregar } = useCarrito();
  const mostrarAviso = useAviso();
  const [cantidad, setCantidad] = useState(1);
  const { datos, cargando, error } = useConsulta(() => api.obtenerProducto(id), [id]);

  if (cargando) return <div className="app"><Cargando /></div>;
  if (error) {
    return (
      <div className="app">
        <BarraSuperior titulo="Detalle" />
        <main className="content"><div className="empty" role="alert">{error.message}</div></main>
      </div>
    );
  }

  const { producto } = datos;
  const agotado = producto.stock <= 0;

  function alAgregar() {
    const resultado = agregar(producto, cantidad);
    mostrarAviso(resultado.mensaje);
    if (resultado.ok) navegar('/carta');
  }

  return (
    <div className="app">
      <BarraSuperior titulo="Detalle" acciones={<BotonCarrito />} />
      <main id="main" className="content">
        <div className="detail-media" role="img" aria-label={producto.nombre}>{obtenerIcono(producto)}</div>
        <p className="muted mt-16">{producto.categoria}</p>
        <h2 className="h1">{producto.nombre}</h2>
        <p className="muted mt-8">{producto.descripcion}</p>
        <p className="price mt-8" style={{ fontSize: '1.4rem' }}>{formatearPesos(producto.precio)}</p>
        <p className="hint">{agotado ? '⊘ Producto agotado' : `${producto.stock} unidades disponibles`}</p>
        {!agotado && (
          <div className="mt-16" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="h2">Cantidad</span>
            <SelectorCantidad valor={cantidad} alCambiar={setCantidad} minimo={1} maximo={Math.min(producto.stock, 50)} />
          </div>
        )}
      </main>
      <div className="bottom-bar">
        <button type="button" className="btn btn--primary" onClick={alAgregar} disabled={agotado}>
          {agotado ? 'Agotado' : `Agregar al carrito · ${formatearPesos(producto.precio * cantidad)}`}
        </button>
      </div>
    </div>
  );
}
