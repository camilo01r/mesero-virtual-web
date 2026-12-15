/**
 * Registro de clientes (R1) con validación en tiempo real:
 * la lista de reglas de la contraseña se marca a medida que se escribe.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BarraSuperior from '../components/BarraSuperior';
import CampoFormulario from '../components/CampoFormulario';
import { useSesion } from '../context/SesionContext';
import { useAviso } from '../context/AvisoContext';
import { api } from '../services/api';
import { REGLAS_CLAVE, esClaveSegura, esCorreoValido, esNombreValido } from '../utils/validaciones';

const FORMULARIO_VACIO = { nombres: '', apellidos: '', email: '', telefono: '', password: '', confirmacion: '' };

/** Devuelve un objeto { campo: mensaje } con los errores del formulario. */
function validar(datos) {
  const errores = {};
  if (!esNombreValido(datos.nombres)) errores.nombres = 'Solo letras (mínimo 2)';
  if (!esNombreValido(datos.apellidos)) errores.apellidos = 'Solo letras (mínimo 2)';
  if (!esCorreoValido(datos.email)) errores.email = 'Correo no válido';
  if (datos.telefono && !/^3\d{9}$/.test(datos.telefono)) errores.telefono = 'Celular de 10 dígitos que empieza por 3';
  if (!esClaveSegura(datos.password)) errores.password = 'La contraseña no cumple las reglas';
  if (datos.confirmacion !== datos.password) errores.confirmacion = 'Las contraseñas no coinciden';
  return errores;
}

export default function Registro() {
  const navegar = useNavigate();
  const { iniciarSesion } = useSesion();
  const mostrarAviso = useAviso();
  const [datos, setDatos] = useState(FORMULARIO_VACIO);
  const [tocados, setTocados] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');

  const errores = validar(datos);
  const alCambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const alSalir = (e) => setTocados({ ...tocados, [e.target.name]: true });
  // Solo se muestra el error de un campo después de que el usuario lo visitó
  const errorDe = (campo) => (tocados[campo] ? errores[campo] : '');

  async function alEnviar(evento) {
    evento.preventDefault();
    setTocados(Object.fromEntries(Object.keys(FORMULARIO_VACIO).map((c) => [c, true])));
    if (Object.keys(errores).length) return;
    try {
      const { confirmacion: _confirmacion, ...cuerpo } = datos;
      await api.registrar(cuerpo);
      await iniciarSesion(datos.email, datos.password);
      mostrarAviso('¡Cuenta creada! Bienvenido');
      navegar('/carta');
    } catch (error) {
      setErrorGeneral(error.detalles.length ? error.detalles.join('. ') : error.message);
    }
  }

  const entrada = (nombre, props = {}) => (
    <input className={`input${errorDe(nombre) ? ' is-invalid' : ''}`} id={nombre} name={nombre} value={datos[nombre]}
      onChange={alCambiar} onBlur={alSalir} aria-invalid={Boolean(errorDe(nombre))} aria-describedby={`${nombre}-err`} {...props} />
  );

  return (
    <div className="app">
      <BarraSuperior titulo="Crear cuenta" />
      <main id="main" className="content">
        <p className="muted">Crea tu cuenta para guardar tu historial de pedidos.</p>
        <form className="form mt-16" onSubmit={alEnviar} noValidate>
          <div className="row-2">
            <CampoFormulario id="nombres" etiqueta="Nombres" error={errorDe('nombres')}>{entrada('nombres', { autoComplete: 'given-name', placeholder: 'Ej. Camilo Andrés' })}</CampoFormulario>
            <CampoFormulario id="apellidos" etiqueta="Apellidos" error={errorDe('apellidos')}>{entrada('apellidos', { autoComplete: 'family-name', placeholder: 'Ej. Rojas Díaz' })}</CampoFormulario>
          </div>
          <CampoFormulario id="email" etiqueta="Correo electrónico" error={errorDe('email')}>{entrada('email', { type: 'email', autoComplete: 'email', placeholder: 'correo@ejemplo.com' })}</CampoFormulario>
          <CampoFormulario id="telefono" etiqueta="Celular (opcional)" error={errorDe('telefono')}>{entrada('telefono', { inputMode: 'numeric', maxLength: 10, placeholder: '3001234567' })}</CampoFormulario>
          <CampoFormulario id="password" etiqueta="Contraseña" error={errorDe('password')}
            ayuda={(
              <ul className="req-list" aria-live="polite">
                {REGLAS_CLAVE.map((regla) => (
                  <li key={regla.clave} className={regla.cumple(datos.password) ? 'ok' : ''}>{regla.texto}</li>
                ))}
              </ul>
            )}>
            {entrada('password', { type: 'password', autoComplete: 'new-password', placeholder: 'Mínimo 8 caracteres' })}
          </CampoFormulario>
          <CampoFormulario id="confirmacion" etiqueta="Confirmar contraseña" error={errorDe('confirmacion')}>{entrada('confirmacion', { type: 'password', autoComplete: 'new-password', placeholder: 'Repite la contraseña' })}</CampoFormulario>
          {errorGeneral && <p className="error-msg" role="alert">{errorGeneral}</p>}
          <button className="btn btn--primary" type="submit">Guardar y continuar</button>
        </form>
      </main>
    </div>
  );
}
