/** Indicador de pasos del checkout: 1 mesa, 2 pago, 3 confirmación. */
const TITULOS = ['Selecciona tu mesa', 'Método de pago', 'Confirmación'];

export default function PasosCheckout({ paso }) {
  return (
    <>
      <ol className="steps" aria-hidden="true">
        {TITULOS.map((titulo, i) => (
          <li key={titulo} className={i + 1 < paso ? 'done' : i + 1 === paso ? 'current' : ''} />
        ))}
      </ol>
      <p className="steps-label">Paso {paso} de 3 — {TITULOS[paso - 1]}</p>
    </>
  );
}
