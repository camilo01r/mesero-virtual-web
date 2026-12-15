/**
 * Contexto del carrito (R3) y de los datos del checkout (mesa, observación,
 * pedido en curso). Se guarda en localStorage para no perderlo al recargar.
 */
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CarritoContext = createContext(null);
const CLAVE_CARRITO = 'mv_carrito';
const CLAVE_CHECKOUT = 'mv_checkout';

const leer = (clave, porDefecto) => {
  try { return JSON.parse(localStorage.getItem(clave)) ?? porDefecto; } catch { return porDefecto; }
};

export function CarritoProvider({ children }) {
  const [items, setItems] = useState(() => leer(CLAVE_CARRITO, []));
  const [checkout, setCheckout] = useState(() => leer(CLAVE_CHECKOUT, { mesa: null, observacion: '' }));

  // Cada vez que cambian, se guardan (efecto secundario)
  useEffect(() => localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items)), [items]);
  useEffect(() => localStorage.setItem(CLAVE_CHECKOUT, JSON.stringify(checkout)), [checkout]);

  /** Agrega unidades validando el stock. Devuelve { ok, mensaje }. */
  function agregar(producto, cantidad = 1) {
    const actual = items.find((i) => i.idProducto === producto.idProducto);
    const nueva = (actual ? actual.cantidad : 0) + cantidad;
    if (producto.stock <= 0) return { ok: false, mensaje: 'Producto agotado' };
    if (nueva > producto.stock) return { ok: false, mensaje: `Solo hay ${producto.stock} unidades disponibles` };
    const item = { idProducto: producto.idProducto, nombre: producto.nombre, precio: producto.precio, categoria: producto.categoria, stock: producto.stock, cantidad: nueva };
    setItems(actual ? items.map((i) => (i.idProducto === producto.idProducto ? item : i)) : [...items, item]);
    return { ok: true, mensaje: `${producto.nombre} agregado al carrito` };
  }

  function cambiarCantidad(idProducto, cantidad) {
    const item = items.find((i) => i.idProducto === idProducto);
    if (!item) return { ok: false };
    if (cantidad > item.stock) return { ok: false, mensaje: `Solo hay ${item.stock} unidades disponibles` };
    setItems(cantidad <= 0 ? items.filter((i) => i.idProducto !== idProducto) : items.map((i) => (i.idProducto === idProducto ? { ...i, cantidad } : i)));
    return { ok: true };
  }

  const quitar = (idProducto) => setItems(items.filter((i) => i.idProducto !== idProducto));
  const vaciar = () => setItems([]);
  const actualizarCheckout = (cambios) => setCheckout((previo) => ({ ...previo, ...cambios }));

  // Valores derivados: se recalculan solo cuando cambian los items
  const resumen = useMemo(() => ({
    cantidadTotal: items.reduce((n, i) => n + i.cantidad, 0),
    total: items.reduce((t, i) => t + i.precio * i.cantidad, 0)
  }), [items]);

  return (
    <CarritoContext.Provider value={{ items, ...resumen, agregar, cambiarCantidad, quitar, vaciar, checkout, actualizarCheckout }}>
      {children}
    </CarritoContext.Provider>
  );
}

export const useCarrito = () => useContext(CarritoContext);
