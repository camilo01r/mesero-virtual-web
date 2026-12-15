/**
 * Contexto de avisos tipo "toast": mensajes cortos que se ocultan solos.
 */
import { createContext, useCallback, useContext, useRef, useState } from 'react';

const AvisoContext = createContext(() => {});

export function AvisoProvider({ children }) {
  const [mensaje, setMensaje] = useState('');
  const temporizador = useRef(null);

  const mostrarAviso = useCallback((texto) => {
    setMensaje(texto);
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setMensaje(''), 2500);
  }, []);

  return (
    <AvisoContext.Provider value={mostrarAviso}>
      {children}
      <div className={`toast${mensaje ? ' show' : ''}`} role="status" aria-live="polite">{mensaje}</div>
    </AvisoContext.Provider>
  );
}

export const useAviso = () => useContext(AvisoContext);
