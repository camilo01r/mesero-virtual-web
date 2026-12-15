/**
 * Contexto de sesión: guarda el usuario autenticado y lo comparte con
 * toda la aplicación (evita pasar props de componente en componente).
 */
import { createContext, useContext, useState } from 'react';
import { api, guardarToken, borrarToken } from '../services/api';

const SesionContext = createContext(null);
const CLAVE_USUARIO = 'mv_usuario';

export function SesionProvider({ children }) {
  // Estado inicial leído de sessionStorage para no perder la sesión al recargar
  const [usuario, setUsuario] = useState(() => JSON.parse(sessionStorage.getItem(CLAVE_USUARIO) || 'null'));

  async function iniciarSesion(email, password) {
    const respuesta = await api.iniciarSesion(email, password);
    guardarToken(respuesta.token);
    sessionStorage.setItem(CLAVE_USUARIO, JSON.stringify(respuesta.usuario));
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
  }

  function cerrarSesion() {
    borrarToken();
    sessionStorage.removeItem(CLAVE_USUARIO);
    setUsuario(null);
  }

  const esPersonal = usuario && ['ADMINISTRADOR', 'COCINA'].includes(usuario.rol);

  return (
    <SesionContext.Provider value={{ usuario, esPersonal, iniciarSesion, cerrarSesion }}>
      {children}
    </SesionContext.Provider>
  );
}

/** Hook para leer la sesión desde cualquier componente. */
export const useSesion = () => useContext(SesionContext);
