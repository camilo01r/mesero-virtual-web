# Mesero Virtual · Front-end en React

Evidencia **GA7-220501096-AA4-EV03** – Componente front-end del proyecto formativo.
Autor: Camilo Andres Rojas Diaz · Ficha 3336203 · SENA ADSO

Aplicación del cliente (pedir y pagar desde la mesa) y panel del restaurante, construida con
**React 19 + Vite + React Router**, conectada a la API REST del proyecto (`mesero-virtual-api`).
Reutiliza los design tokens y estilos de la maquetación de la guía 6 (tema oscuro, acento #e8875a).

## Ejecución
1. Encender la API (`mesero-virtual-api`: `npm start`, puerto 3000).
2. En esta carpeta: copiar `.env.example` como `.env` (ya apunta a `http://localhost:3000/api`).
3. ```bash
   npm install
   npm run dev
   ```
4. Abrir http://localhost:5173 · Para simular el QR de la mesa 4: http://localhost:5173/?qr=MV-QR-0004

Otros comandos: `npm run lint` (ESLint, estándar de codificación) · `npm run build` (compilación de producción).

## Funcionalidades
- **R1** Registro con validación en vivo (nombres, correo, celular, contraseña 8+ con mayúscula y número, confirmación), inicio de sesión con JWT, acceso como invitado.
- **R2** Carta: pestañas Comida/Bebidas, filtros por categoría y búsqueda en vivo.
- **R3** Carrito con control de stock, subtotal y persistencia.
- **Checkout** mesa → pago (tarjeta con Luhn y vencimiento, PSE, efectivo) → confirmación; pantalla de pago rechazado y reintento.
- **Estado del pedido** con línea de tiempo que se actualiza cada 5 s.
- **R4** Panel del restaurante (rol ADMINISTRADOR o COCINA): indicadores, pedidos con cambio de estado, productos, mesas; editor de productos con vista previa en vivo.

## Datos de prueba
Administrador `admin@meserovirtual.co / Admin2026` · Cocina `cocina@meserovirtual.co / Cocina2026` · Cliente `laura.gomez@correo.com / Laura2026`
Tarjeta aprobada `4242 4242 4242 4242` · rechazada `4000 0000 0000 0002` (cualquier fecha futura, CVV de 3 dígitos).

## Estructura
```
src/main.jsx           punto de entrada
src/App.jsx            proveedores y rutas
src/components/        componentes reutilizables (BarraSuperior, TarjetaProducto, SelectorCantidad,
                       CampoFormulario, PasosCheckout, MenuAdmin, RutaProtegida, LimiteErrores (clase)...)
src/pages/             una página por ruta; pages/admin/ para el panel
src/context/           SesionContext, CarritoContext, AvisoContext
src/hooks/useConsulta  hook personalizado para consultar la API
src/services/api.js    cliente de la API REST
src/utils/             formato y validaciones
src/styles/            estilos (design tokens de la guía 6)
capturas/              pantallazos del funcionamiento
```
