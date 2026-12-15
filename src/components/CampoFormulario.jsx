/**
 * Campo de formulario accesible: etiqueta, entrada y mensaje de error
 * enlazados con htmlFor / aria-describedby.
 */
export default function CampoFormulario({ id, etiqueta, error, children, ayuda }) {
  return (
    <div className="field">
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {ayuda}
      <span className="error-msg" id={`${id}-err`} aria-live="polite">{error}</span>
    </div>
  );
}
