/** Mensaje mientras se espera la respuesta de la API. */
export default function Cargando({ texto = 'Cargando…' }) {
  return <p className="muted center mt-24" role="status">{texto}</p>;
}
