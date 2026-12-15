/**
 * Utilidades de formato para mostrar datos al usuario.
 */

/** Convierte un número a pesos colombianos: 24900 -> "COP 24.900" */
export function formatearPesos(valor) {
  return 'COP ' + Number(valor || 0).toLocaleString('es-CO', { maximumFractionDigits: 0 });
}

/** Ícono del producto (aún no hay fotos reales): por palabra clave o por categoría. */
const ICONOS_PALABRA = [
  [/coco/i, '🥥'], [/pizza/i, '🍕'], [/hamburguesa/i, '🍔'], [/caprese/i, '🥙'], [/ensalada/i, '🥗'],
  [/pasta|spaghetti/i, '🍝'], [/jugo|limonada/i, '🧃'], [/vino/i, '🍷'], [/cerveza/i, '🍺'], [/caf[eé]|t[eé] /i, '☕']
];
const ICONOS_CATEGORIA = {
  Pizzas: '🍕', Hamburguesas: '🍔', Ensaladas: '🥗', Pastas: '🍝',
  Jugos: '🧃', Vinos: '🍷', Cervezas: '🍺', Calientes: '☕'
};

export function obtenerIcono(producto) {
  const coincidencia = ICONOS_PALABRA.find(([patron]) => patron.test(producto.nombre || ''));
  if (coincidencia) return coincidencia[1];
  return ICONOS_CATEGORIA[producto.categoria] || '🍽';
}

/** Nombres legibles de los estados del pedido. */
export const ESTADOS_PEDIDO = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  LISTO: 'Listo para servir',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado'
};
