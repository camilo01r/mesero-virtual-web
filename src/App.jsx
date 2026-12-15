/**
 * Componente raíz: proveedores de contexto y tabla de rutas de la aplicación.
 */
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import LimiteErrores from './components/LimiteErrores';
import RutaProtegida from './components/RutaProtegida';
import { AvisoProvider } from './context/AvisoContext';
import { CarritoProvider } from './context/CarritoContext';
import { SesionProvider } from './context/SesionContext';
import Carrito from './pages/Carrito';
import Carta from './pages/Carta';
import Confirmacion from './pages/Confirmacion';
import DetalleProducto from './pages/DetalleProducto';
import EstadoPedido from './pages/EstadoPedido';
import Inicio from './pages/Inicio';
import Login from './pages/Login';
import Mesa from './pages/Mesa';
import NoEncontrado from './pages/NoEncontrado';
import Pago from './pages/Pago';
import PagoRechazado from './pages/PagoRechazado';
import Registro from './pages/Registro';
import EditorProducto from './pages/admin/EditorProducto';
import PanelAdmin from './pages/admin/PanelAdmin';

export default function App() {
  return (
    <LimiteErrores>
      <BrowserRouter>
        <SesionProvider>
          <CarritoProvider>
            <AvisoProvider>
              <a className="skip-link" href="#main">Saltar al contenido</a>
              <Routes>
                {/* Cliente */}
                <Route path="/" element={<Inicio />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<Registro />} />
                <Route path="/carta" element={<Carta />} />
                <Route path="/producto/:id" element={<DetalleProducto />} />
                <Route path="/carrito" element={<Carrito />} />
                <Route path="/checkout/mesa" element={<Mesa />} />
                <Route path="/checkout/pago" element={<Pago />} />
                <Route path="/checkout/confirmacion" element={<Confirmacion />} />
                <Route path="/pago-rechazado" element={<PagoRechazado />} />
                <Route path="/pedido/:codigo" element={<EstadoPedido />} />
                {/* Restaurante (rutas protegidas por rol) */}
                <Route path="/admin" element={<RutaProtegida roles={['ADMINISTRADOR', 'COCINA']}><PanelAdmin /></RutaProtegida>} />
                <Route path="/admin/producto/:id" element={<RutaProtegida roles={['ADMINISTRADOR']}><EditorProducto /></RutaProtegida>} />
                <Route path="*" element={<NoEncontrado />} />
              </Routes>
            </AvisoProvider>
          </CarritoProvider>
        </SesionProvider>
      </BrowserRouter>
    </LimiteErrores>
  );
}
