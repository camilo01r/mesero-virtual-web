/**
 * Componente de CLASE (Error Boundary). React solo permite capturar errores
 * de renderizado con componentes de clase: usa el ciclo de vida
 * getDerivedStateFromError / componentDidCatch.
 */
import { Component } from 'react';

export default class LimiteErrores extends Component {
  constructor(props) {
    super(props);
    this.state = { hayError: false };
  }

  static getDerivedStateFromError() {
    return { hayError: true };
  }

  componentDidCatch(error, informacion) {
    console.error('Error en la interfaz:', error, informacion.componentStack);
  }

  render() {
    if (this.state.hayError) {
      return (
        <div className="app"><main className="content content--center center">
          <div className="status-icon status-icon--err" aria-hidden="true">!</div>
          <h1 className="h1">Algo salió mal</h1>
          <p className="muted mt-8">Recarga la página para continuar.</p>
          <button type="button" className="btn btn--primary mt-24" onClick={() => window.location.assign('/')}>Volver al inicio</button>
        </main></div>
      );
    }
    return this.props.children;
  }
}
