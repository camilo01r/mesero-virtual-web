/**
 * Hook personalizado para consultar la API: maneja los estados
 * cargando / datos / error y permite recargar.
 * Uso: const { datos, cargando, error, recargar } = useConsulta(() => api.listarMesas(), []);
 */
import { useCallback, useEffect, useState } from 'react';

export default function useConsulta(funcionConsulta, dependencias = []) {
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: null });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const consultar = useCallback(funcionConsulta, dependencias);

  const recargar = useCallback(async () => {
    try {
      const datos = await consultar();
      setEstado({ datos, cargando: false, error: null });
    } catch (error) {
      setEstado({ datos: null, cargando: false, error });
    }
  }, [consultar]);

  useEffect(() => {
    let activo = true; // evita actualizar el estado si el componente ya se desmontó
    consultar()
      .then((datos) => activo && setEstado({ datos, cargando: false, error: null }))
      .catch((error) => activo && setEstado({ datos: null, cargando: false, error }));
    return () => { activo = false; };
  }, [consultar]);

  return { ...estado, recargar };
}
