/** Página para rutas que no existen (404). */
import { Link } from 'react-router-dom';

export default function NoEncontrado() {
  return (
    <div className="app">
      <main className="content content--center center">
        <div className="status-icon status-icon--err" aria-hidden="true">?</div>
        <h1 className="h1">Página no encontrada</h1>
        <Link className="btn btn--primary mt-24" to="/">Ir al inicio</Link>
      </main>
    </div>
  );
}
