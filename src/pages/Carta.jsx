/**
 * Carta digital (R2): búsqueda en vivo, pestañas Comida/Bebidas
 * y filtros por categoría. Los datos vienen de la API.
 */
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BarraSuperior from '../components/BarraSuperior';
import BotonCarrito from '../components/BotonCarrito';
import Cargando from '../components/Cargando';
import TarjetaProducto from '../components/TarjetaProducto';
import { useAviso } from '../context/AvisoContext';
import { useCarrito } from '../context/CarritoContext';
import { useSesion } from '../context/SesionContext';
import useConsulta from '../hooks/useConsulta';
import { api } from '../services/api';

const PESTANAS = [
  { tipo: 'COMIDA', texto: '🍽 Comida' },
  { tipo: 'BEBIDA', texto: '🥤 Bebidas' }
];

export default function Carta() {
  const { usuario, esPersonal, cerrarSesion } = useSesion();
  const { agregar } = useCarrito();
  const mostrarAviso = useAviso();
  const navegar = useNavigate();
  const [tipo, setTipo] = useState('COMIDA');
  const [idCategoria, setIdCategoria] = useState(null);
  const [busqueda, setBusqueda] = useState('');

  // Se consultan juntos productos y categorías
  const { datos, cargando, error, recargar } = useConsulta(
    () => Promise.all([api.listarProductos({ disponibles: 'true' }), api.listarCategorias()]), []
  );
  const productos = useMemo(() => (datos ? datos[0].productos : []), [datos]);
  const categorias = datos ? datos[1].categorias.filter((c) => c.tipo === tipo) : [];

  // Filtrado en el navegador: con texto busca en toda la carta
  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (texto) {
      return productos.filter((p) => `${p.nombre} ${p.descripcion} ${p.categoria}`.toLowerCase().includes(texto));
    }
    return productos.filter((p) => p.tipo === tipo && (idCategoria === null || p.idCategoria === idCategoria));
  }, [productos, busqueda, tipo, idCategoria]);

  function cambiarPestana(nuevoTipo) {
    setTipo(nuevoTipo);
    setIdCategoria(null);
    setBusqueda('');
  }

  function alAgregar(producto) {
    mostrarAviso(agregar(producto).mensaje);
  }

  function salir() {
    cerrarSesion();
    navegar('/');
  }

  const botonPerfil = usuario
    ? <button type="button" className="icon-btn" aria-label="Cerrar sesión" title="Cerrar sesión" onClick={salir}>⎋</button>
    : <Link to="/" className="icon-btn" aria-label="Inicio">⌂</Link>;

  return (
    <div className="app">
      <BarraSuperior titulo="Mesero Virtual" alineadoIzquierda inicio={botonPerfil} acciones={<BotonCarrito />} />
      <main id="main" className="content">
        <p className="muted">
          {usuario ? `Hola, ${usuario.nombres} 👋` : 'Hola, invitado 👋'}
          {esPersonal && <> · <Link to="/admin">Ir al panel</Link></>}
        </p>
        <form className="search mt-8" role="search" onSubmit={(e) => e.preventDefault()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <label className="sr-only" htmlFor="buscar">Buscar en la carta</label>
          <input type="search" id="buscar" placeholder="¿Qué deseas comer hoy?" autoComplete="off" maxLength={60}
            value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </form>

        <div className="tabs" role="tablist" aria-label="Tipo de producto">
          {PESTANAS.map((p) => (
            <button key={p.tipo} type="button" className="tab" role="tab" aria-selected={tipo === p.tipo} onClick={() => cambiarPestana(p.tipo)}>{p.texto}</button>
          ))}
        </div>
        <div className="chips" aria-label="Filtrar por categoría">
          <button type="button" className="chip" aria-pressed={idCategoria === null} onClick={() => setIdCategoria(null)}>Todo</button>
          {categorias.map((c) => (
            <button key={c.idCategoria} type="button" className="chip" aria-pressed={idCategoria === c.idCategoria} onClick={() => setIdCategoria(c.idCategoria)}>{c.nombre}</button>
          ))}
        </div>

        <p className="sr-only" aria-live="polite">{visibles.length} productos encontrados</p>
        {cargando && <Cargando texto="Cargando la carta…" />}
        {error && (
          <div className="empty" role="alert">{error.message}<br />
            <button type="button" className="btn btn--outline mt-16" onClick={recargar}>Reintentar</button>
          </div>
        )}
        {!cargando && !error && (
          <section className="grid" aria-label="Productos">
            {visibles.length === 0
              ? <div className="empty" style={{ gridColumn: '1/-1' }}>No encontramos productos para “{busqueda}”.<br />Intenta con otra palabra.</div>
              : visibles.map((p) => <TarjetaProducto key={p.idProducto} producto={p} alAgregar={alAgregar} />)}
          </section>
        )}
      </main>
    </div>
  );
}
