/**
 * Inicio de sesión (R1). Valida en el navegador y luego en la API.
 * El personal (administrador/cocina) entra al panel; el cliente a la carta.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BarraSuperior from '../components/BarraSuperior';
import CampoFormulario from '../components/CampoFormulario';
import Logo from '../components/Logo';
import { useSesion } from '../context/SesionContext';
import { esCorreoValido } from '../utils/validaciones';

export default function Login() {
  const { iniciarSesion } = useSesion();
  const navegar = useNavigate();
  const [formulario, setFormulario] = useState({ email: '', password: '' });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  // Un solo manejador para todos los campos (formulario controlado)
  const alCambiar = (evento) => setFormulario({ ...formulario, [evento.target.name]: evento.target.value });

  async function alEnviar(evento) {
    evento.preventDefault();
    const nuevosErrores = {};
    if (!esCorreoValido(formulario.email)) nuevosErrores.email = 'Escribe un correo válido, por ejemplo usuario@correo.com';
    if (!formulario.password) nuevosErrores.password = 'Escribe tu contraseña';
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length) return;

    setEnviando(true);
    try {
      const usuario = await iniciarSesion(formulario.email, formulario.password);
      navegar(['ADMINISTRADOR', 'COCINA'].includes(usuario.rol) ? '/admin' : '/carta');
    } catch (error) {
      setErrores({ general: error.message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="app">
      <BarraSuperior titulo="Inicio de sesión" />
      <main id="main" className="content">
        <div className="center mt-8"><Logo /><p className="brand h2">Mesero Virtual</p></div>
        <section className="card-light mt-16" aria-labelledby="t-login">
          <h2 id="t-login" className="h2 center">Bienvenido</h2>
          <form className="form mt-16" onSubmit={alEnviar} noValidate>
            <CampoFormulario id="email" etiqueta="Correo electrónico" error={errores.email}>
              <input className={`input${errores.email ? ' is-invalid' : ''}`} type="email" id="email" name="email" autoComplete="email"
                placeholder="usuario@correo.com" value={formulario.email} onChange={alCambiar} aria-invalid={Boolean(errores.email)} aria-describedby="email-err" />
            </CampoFormulario>
            <CampoFormulario id="password" etiqueta="Contraseña" error={errores.password}>
              <input className={`input${errores.password ? ' is-invalid' : ''}`} type="password" id="password" name="password" autoComplete="current-password"
                placeholder="••••••••" value={formulario.password} onChange={alCambiar} aria-invalid={Boolean(errores.password)} aria-describedby="password-err" />
            </CampoFormulario>
            {errores.general && <p className="error-msg" role="alert">{errores.general}</p>}
            <button className="btn btn--dark" type="submit" disabled={enviando}>{enviando ? 'Ingresando…' : 'Iniciar sesión'}</button>
            <p className="center muted">¿No tienes cuenta? <Link to="/registro">Crear cuenta</Link></p>
          </form>
        </section>
        <Link className="btn btn--ghost mt-16" to="/carta">Continuar como invitado</Link>
        <p className="hint center">Demo administrador: admin@meserovirtual.co / Admin2026</p>
      </main>
    </div>
  );
}
