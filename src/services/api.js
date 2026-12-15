/**
 * Cliente HTTP de la API REST de Mesero Virtual (evidencia AA5-EV03).
 * Centraliza la URL base, el token JWT y el manejo de errores para que
 * los componentes solo llamen funciones como api.listarProductos().
 */
const URL_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const CLAVE_TOKEN = 'mv_token';

/** Error con el código HTTP y los detalles que envió la API. */
export class ErrorApi extends Error {
  constructor(mensaje, estado, detalles = []) {
    super(mensaje);
    this.estado = estado;
    this.detalles = detalles;
  }
}

export const guardarToken = (token) => sessionStorage.setItem(CLAVE_TOKEN, token);
export const borrarToken = () => sessionStorage.removeItem(CLAVE_TOKEN);

/** Hace la petición, agrega el token si existe y convierte la respuesta a JSON. */
async function peticion(ruta, { metodo = 'GET', cuerpo } = {}) {
  const encabezados = { 'Content-Type': 'application/json' };
  const token = sessionStorage.getItem(CLAVE_TOKEN);
  if (token) encabezados.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(`${URL_BASE}${ruta}`, {
      method: metodo,
      headers: encabezados,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
  } catch {
    throw new ErrorApi('No hay conexión con el servidor. Verifique que la API esté encendida.', 0);
  }
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    throw new ErrorApi(datos.mensaje || 'Ocurrió un error inesperado', respuesta.status, datos.detalles || []);
  }
  return datos;
}

const conParametros = (ruta, parametros) => {
  const consulta = new URLSearchParams(Object.entries(parametros).filter(([, v]) => v !== undefined && v !== null && v !== ''));
  return consulta.toString() ? `${ruta}?${consulta}` : ruta;
};

export const api = {
  // Autenticación (R1)
  iniciarSesion: (email, password) => peticion('/auth/login', { metodo: 'POST', cuerpo: { email, password } }),
  registrar: (datos) => peticion('/auth/registro', { metodo: 'POST', cuerpo: datos }),

  // Carta (R2)
  listarCategorias: () => peticion('/categorias'),
  listarProductos: (filtros = {}) => peticion(conParametros('/productos', filtros)),
  obtenerProducto: (id) => peticion(`/productos/${id}`),

  // Administración (R4)
  crearProducto: (producto) => peticion('/productos', { metodo: 'POST', cuerpo: producto }),
  actualizarProducto: (id, producto) => peticion(`/productos/${id}`, { metodo: 'PUT', cuerpo: producto }),
  cambiarDisponibilidad: (id, disponible) => peticion(`/productos/${id}/disponibilidad`, { metodo: 'PATCH', cuerpo: { disponible } }),
  eliminarProducto: (id) => peticion(`/productos/${id}`, { metodo: 'DELETE' }),

  // Mesas, pedidos y pagos (R3 y checkout)
  listarMesas: () => peticion('/mesas'),
  obtenerMesaPorQr: (codigo) => peticion(`/mesas/qr/${encodeURIComponent(codigo)}`),
  crearPedido: (pedido) => peticion('/pedidos', { metodo: 'POST', cuerpo: pedido }),
  obtenerPedido: (codigo) => peticion(`/pedidos/${encodeURIComponent(codigo)}`),
  listarPedidos: (estado) => peticion(conParametros('/pedidos', { estado })),
  cambiarEstadoPedido: (codigo, estado) => peticion(`/pedidos/${encodeURIComponent(codigo)}/estado`, { metodo: 'PATCH', cuerpo: { estado } }),
  listarMetodosPago: () => peticion('/metodos-pago'),
  pagar: (pago) => peticion('/pagos', { metodo: 'POST', cuerpo: pago })
};
