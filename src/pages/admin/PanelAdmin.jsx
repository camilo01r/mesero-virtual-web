/**
 * Panel del restaurante (R4): indicadores, productos de la carta,
 * pedidos con cambio de estado y mesas. Disponible para ADMINISTRADOR y COCINA.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Cargando from '../../components/Cargando';
import MenuAdmin from '../../components/MenuAdmin';
import { useAviso } from '../../context/AvisoContext';
import { useSesion } from '../../context/SesionContext';
import useConsulta from '../../hooks/useConsulta';
import { api } from '../../services/api';
import { ESTADOS_PEDIDO, formatearPesos, obtenerIcono } from '../../utils/formato';

// Estados a los que puede pasar cada pedido (igual que en la API)
const SIGUIENTES = {
  PENDIENTE: ['EN_PREPARACION', 'CANCELADO'],
  EN_PREPARACION: ['LISTO', 'CANCELADO'],
  LISTO: ['ENTREGADO'],
  ENTREGADO: [],
  CANCELADO: []
};

function EtiquetaStock({ producto }) {
  if (!producto.disponible) return <span className="status status--off">Oculto</span>;
  if (producto.stock <= 0) return <span className="status status--off">Agotado</span>;
  if (producto.stock <= 8) return <span className="status status--low">Pocas unidades</span>;
  return <span className="status status--ok">Disponible</span>;
}

export default function PanelAdmin() {
  const { usuario } = useSesion();
  const mostrarAviso = useAviso();
  const esAdmin = usuario.rol === 'ADMINISTRADOR';
  const [filtro, setFiltro] = useState('');
  const { datos, cargando, error, recargar } = useConsulta(
    () => Promise.all([api.listarProductos(), api.listarPedidos(), api.listarMesas()]), []
  );

  // Los pedidos se refrescan cada 10 s para ver los nuevos que llegan
  useEffect(() => {
    const temporizador = setInterval(recargar, 10000);
    return () => clearInterval(temporizador);
  }, [recargar]);

  const [productos, pedidos, mesas] = datos ? [datos[0].productos, datos[1].pedidos, datos[2].mesas] : [[], [], []];
  const productosFiltrados = productos.filter((p) => p.nombre.toLowerCase().includes(filtro.trim().toLowerCase()));
  const ventas = pedidos.filter((p) => p.estado !== 'CANCELADO').reduce((t, p) => t + Number(p.total), 0);

  async function cambiarEstado(codigo, estado) {
    try {
      await api.cambiarEstadoPedido(codigo, estado);
      mostrarAviso(`${codigo}: ${ESTADOS_PEDIDO[estado]} (notificado al cliente)`);
      recargar();
    } catch (e) {
      mostrarAviso(e.message);
    }
  }

  return (
    <MenuAdmin>
      <header className="admin__head">
        <div>
          <h1 className="h1">Resumen del restaurante</h1>
          <p className="muted">{new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        {esAdmin && <Link className="btn btn--primary btn--auto" to="/admin/producto/nuevo">+ Nuevo producto</Link>}
      </header>
      {cargando && <Cargando />}
      {error && <p className="error-msg" role="alert">{error.message}</p>}
      {datos && (
        <>
          <section className="stats" aria-label="Indicadores">
            <article className="stat"><p className="muted">Pedidos registrados</p><p className="stat__num">{pedidos.length}</p></article>
            <article className="stat"><p className="muted">Ventas</p><p className="stat__num">{formatearPesos(ventas)}</p></article>
            <article className="stat"><p className="muted">Productos agotados</p><p className="stat__num">{productos.filter((p) => p.stock <= 0).length}</p></article>
          </section>

          <section className="panel" aria-labelledby="t-ped">
            <h2 className="h2" id="t-ped">Pedidos recibidos</h2>
            <p className="muted hint">Cambia el estado y el cliente lo ve en su pantalla “Mi pedido”.</p>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th scope="col">Código</th><th scope="col">Mesa</th><th scope="col">Hora</th><th scope="col">Total</th><th scope="col">Estado</th></tr></thead>
                <tbody>
                  {pedidos.map((p) => (
                    <tr key={p.codigo}>
                      <td><strong>{p.codigo}</strong></td>
                      <td>Mesa {p.mesa}</td>
                      <td>{new Date(p.fechaHora).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}</td>
                      <td>{formatearPesos(p.total)}</td>
                      <td>
                        <label className="sr-only" htmlFor={`est-${p.codigo}`}>Estado de {p.codigo}</label>
                        <select className="input input--sm" style={{ width: 180 }} id={`est-${p.codigo}`} value={p.estado}
                          onChange={(e) => cambiarEstado(p.codigo, e.target.value)} disabled={SIGUIENTES[p.estado].length === 0}>
                          {[p.estado, ...SIGUIENTES[p.estado]].map((estado) => <option key={estado} value={estado}>{ESTADOS_PEDIDO[estado]}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel" aria-labelledby="t-prod">
            <div className="panel__head">
              <h2 className="h2" id="t-prod">Productos de la carta</h2>
              <label className="sr-only" htmlFor="a-buscar">Buscar producto</label>
              <input className="input input--sm" type="search" id="a-buscar" placeholder="Buscar producto…" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th scope="col">Producto</th><th scope="col">Categoría</th><th scope="col">Precio</th><th scope="col">Stock</th><th scope="col">Estado</th>{esAdmin && <th scope="col"><span className="sr-only">Acciones</span></th>}</tr></thead>
                <tbody>
                  {productosFiltrados.map((p) => (
                    <tr key={p.idProducto}>
                      <td><div className="prod-cell"><span aria-hidden="true">{obtenerIcono(p)}</span><span>{p.nombre}</span></div></td>
                      <td>{p.categoria}</td>
                      <td>{formatearPesos(p.precio)}</td>
                      <td>{p.stock}</td>
                      <td><EtiquetaStock producto={p} /></td>
                      {esAdmin && <td><Link className="btn-sm" to={`/admin/producto/${p.idProducto}`} aria-label={`Editar ${p.nombre}`}>Editar</Link></td>}
                    </tr>
                  ))}
                  {productosFiltrados.length === 0 && <tr><td colSpan={6} className="muted">Sin resultados</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel" aria-labelledby="t-mesas">
            <h2 className="h2" id="t-mesas">Mesas</h2>
            <div className="mesas-admin">
              {mesas.map((m) => (
                <div key={m.idMesa} className={`mesa-admin${m.estado === 'OCUPADA' ? ' ocupada' : ''}`}>Mesa {m.numero}<br /><span className="hint">{m.estado === 'OCUPADA' ? 'Ocupada' : m.estado === 'INACTIVA' ? 'Inactiva' : 'Libre'}</span></div>
              ))}
            </div>
          </section>
        </>
      )}
    </MenuAdmin>
  );
}
