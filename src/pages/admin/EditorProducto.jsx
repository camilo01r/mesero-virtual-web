/**
 * Crear / editar un producto con VISTA PREVIA en vivo (R4).
 * Ruta /admin/producto/nuevo crea; /admin/producto/:id edita.
 */
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CampoFormulario from '../../components/CampoFormulario';
import MenuAdmin from '../../components/MenuAdmin';
import { useAviso } from '../../context/AvisoContext';
import useConsulta from '../../hooks/useConsulta';
import { api } from '../../services/api';
import { formatearPesos, obtenerIcono } from '../../utils/formato';

const PRODUCTO_VACIO = { nombre: '', idCategoria: '', descripcion: '', precio: '', stock: '', disponible: true };

function validar(p) {
  const errores = {};
  if (p.nombre.trim().length < 3) errores.nombre = 'Mínimo 3 caracteres';
  if (!p.idCategoria) errores.idCategoria = 'Elige una categoría';
  if (!(Number(p.precio) >= 100)) errores.precio = 'El precio mínimo es COP 100';
  if (p.stock === '' || !Number.isInteger(Number(p.stock)) || Number(p.stock) < 0) errores.stock = 'Entero mayor o igual a 0';
  return errores;
}

export default function EditorProducto() {
  const { id } = useParams();
  const esNuevo = id === 'nuevo';
  const navegar = useNavigate();
  const mostrarAviso = useAviso();
  const [producto, setProducto] = useState(PRODUCTO_VACIO);
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState('');
  // Después del primer intento de guardar, los errores se recalculan en vivo
  const errores = intentoGuardar ? validar(producto) : {};
  const { datos: datosCategorias } = useConsulta(() => api.listarCategorias(), []);
  const categorias = datosCategorias ? datosCategorias.categorias : [];

  // Si es edición, se cargan los datos actuales del producto
  useEffect(() => {
    if (esNuevo) { setProducto(PRODUCTO_VACIO); return; }
    api.obtenerProducto(id)
      .then(({ producto: p }) => setProducto({ nombre: p.nombre, idCategoria: String(p.idCategoria), descripcion: p.descripcion || '', precio: String(p.precio), stock: String(p.stock), disponible: p.disponible }))
      .catch((e) => mostrarAviso(e.message));
  }, [id, esNuevo, mostrarAviso]);

  const alCambiar = (e) => {
    const { name, value, type, checked } = e.target;
    setProducto({ ...producto, [name]: type === 'checkbox' ? checked : value });
  };

  async function alGuardar(evento) {
    evento.preventDefault();
    setIntentoGuardar(true);
    if (Object.keys(validar(producto)).length) return;
    const cuerpo = { ...producto, idCategoria: Number(producto.idCategoria), precio: Number(producto.precio), stock: Number(producto.stock) };
    try {
      if (esNuevo) await api.crearProducto(cuerpo);
      else await api.actualizarProducto(id, cuerpo);
      mostrarAviso(esNuevo ? 'Producto creado y publicado' : 'Cambios guardados');
      navegar('/admin');
    } catch (e) {
      setErrorGeneral(e.detalles.length ? e.detalles.join('. ') : e.message);
    }
  }

  async function alEliminar() {
    if (!window.confirm(`¿Eliminar "${producto.nombre}" de la carta?`)) return;
    try {
      await api.eliminarProducto(id);
      mostrarAviso('Producto eliminado');
      navegar('/admin');
    } catch (e) {
      // Si tiene pedidos no se puede borrar: se oculta de la carta
      if (e.estado === 409) {
        await api.cambiarDisponibilidad(id, false);
        mostrarAviso('Tiene pedidos asociados: se ocultó de la carta');
        navegar('/admin');
      } else {
        mostrarAviso(e.message);
      }
    }
  }

  const categoria = categorias.find((c) => String(c.idCategoria) === producto.idCategoria);
  const vistaPrevia = { nombre: producto.nombre || 'Nombre del producto', categoria: categoria?.nombre };

  return (
    <MenuAdmin>
      <header className="admin__head">
        <div>
          <Link to="/admin" className="muted">← Volver al panel</Link>
          <h1 className="h1">{esNuevo ? 'Nuevo producto' : 'Editar producto'}</h1>
        </div>
      </header>
      <div className="editor">
        <form className="panel form" onSubmit={alGuardar} noValidate>
          <CampoFormulario id="nombre" etiqueta="Nombre del producto" error={errores.nombre}>
            <input className="input" id="nombre" name="nombre" maxLength={80} value={producto.nombre} onChange={alCambiar} aria-describedby="nombre-err" />
          </CampoFormulario>
          <CampoFormulario id="idCategoria" etiqueta="Categoría" error={errores.idCategoria}>
            <select className="input" id="idCategoria" name="idCategoria" value={producto.idCategoria} onChange={alCambiar} aria-describedby="idCategoria-err">
              <option value="">Selecciona…</option>
              {categorias.map((c) => <option key={c.idCategoria} value={c.idCategoria}>{c.nombre} ({c.tipo.toLowerCase()})</option>)}
            </select>
          </CampoFormulario>
          <CampoFormulario id="descripcion" etiqueta="Descripción" ayuda={<span className="hint">{producto.descripcion.length}/255 caracteres</span>}>
            <textarea className="input" id="descripcion" name="descripcion" rows="3" maxLength={255} value={producto.descripcion} onChange={alCambiar} />
          </CampoFormulario>
          <div className="row-2">
            <CampoFormulario id="precio" etiqueta="Precio (COP)" error={errores.precio}>
              <input className="input" id="precio" name="precio" type="number" min="100" step="100" value={producto.precio} onChange={alCambiar} aria-describedby="precio-err" />
            </CampoFormulario>
            <CampoFormulario id="stock" etiqueta="Unidades disponibles" error={errores.stock}>
              <input className="input" id="stock" name="stock" type="number" min="0" step="1" value={producto.stock} onChange={alCambiar} aria-describedby="stock-err" />
            </CampoFormulario>
          </div>
          <label className="check"><input type="checkbox" name="disponible" checked={producto.disponible} onChange={alCambiar} /> Visible en la carta</label>
          {errorGeneral && <p className="error-msg" role="alert">{errorGeneral}</p>}
          <div className="form-actions">
            <button className="btn btn--primary" type="submit">Guardar y publicar</button>
            {!esNuevo && <button className="btn btn--outline btn--danger" type="button" onClick={alEliminar}>Quitar del menú</button>}
          </div>
        </form>
        <aside className="panel preview" aria-labelledby="t-prev">
          <h2 className="h2" id="t-prev">Vista previa</h2>
          <p className="hint">Así verán los clientes el producto en la carta.</p>
          <div className="preview__phone">
            <article className="product-card">
              <div className="product-card__media">{obtenerIcono(vistaPrevia)}</div>
              <div className="product-card__body">
                <span className="product-card__name">{vistaPrevia.nombre}</span>
                <span className="hint">{producto.descripcion}</span>
                <div className="product-card__row"><span className="price">{formatearPesos(producto.precio)}</span><span className="add-btn" aria-hidden="true">+</span></div>
              </div>
            </article>
          </div>
        </aside>
      </div>
    </MenuAdmin>
  );
}
