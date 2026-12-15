/** Botones − / + para elegir una cantidad entre minimo y maximo. */
export default function SelectorCantidad({ valor, alCambiar, minimo = 1, maximo = 99, pequeno = false, etiqueta = 'Cantidad' }) {
  return (
    <div className={`stepper${pequeno ? ' stepper--sm' : ''}`} aria-label={etiqueta}>
      <button type="button" aria-label="Quitar una unidad" onClick={() => alCambiar(valor - 1)} disabled={valor <= minimo && minimo > 0}>−</button>
      <output aria-live="polite">{valor}</output>
      <button type="button" aria-label="Agregar una unidad" onClick={() => alCambiar(valor + 1)} disabled={valor >= maximo}>+</button>
    </div>
  );
}
