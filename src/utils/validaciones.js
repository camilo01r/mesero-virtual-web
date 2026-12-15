/**
 * Reglas de validación de formularios (mismas reglas que valida la API).
 */
export const REGLAS_CLAVE = [
  { clave: 'longitud', texto: 'Mínimo 8 caracteres', cumple: (v) => v.length >= 8 },
  { clave: 'mayuscula', texto: 'Al menos 1 letra mayúscula', cumple: (v) => /[A-Z]/.test(v) },
  { clave: 'numero', texto: 'Al menos 1 número', cumple: (v) => /\d/.test(v) }
];

export const esCorreoValido = (correo) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim());
export const esNombreValido = (nombre) => /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü' ]{2,60}$/.test(nombre.trim());
export const esClaveSegura = (clave) => REGLAS_CLAVE.every((regla) => regla.cumple(clave));

/** Algoritmo de Luhn para detectar números de tarjeta mal digitados. */
export function pasaLuhn(numero) {
  const digitos = numero.replace(/\s/g, '');
  if (!/^\d{13,19}$/.test(digitos)) return false;
  let suma = 0;
  let duplicar = false;
  for (let i = digitos.length - 1; i >= 0; i--) {
    let d = Number(digitos[i]);
    if (duplicar) { d *= 2; if (d > 9) d -= 9; }
    suma += d;
    duplicar = !duplicar;
  }
  return suma % 10 === 0;
}

/** Valida vencimiento MM/AA y que no esté vencida. */
export function esVencimientoValido(texto) {
  const partes = /^(\d{2})\/(\d{2})$/.exec(texto);
  if (!partes) return false;
  const mes = Number(partes[1]);
  if (mes < 1 || mes > 12) return false;
  const finDeMes = new Date(2000 + Number(partes[2]), mes, 0, 23, 59, 59);
  return finDeMes >= new Date();
}

/** Agrupa los dígitos de la tarjeta de 4 en 4 mientras se escribe. */
export const formatearTarjeta = (valor) =>
  valor.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');

/** Escribe la barra del vencimiento automáticamente: 1228 -> 12/28 */
export function formatearVencimiento(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 4);
  return digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos;
}
