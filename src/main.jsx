// Punto de entrada — HeroUIProvider envuelve toda la app
import React from 'react'
import ReactDOM from 'react-dom/client'
import { HeroUIProvider } from '@heroui/react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ProveedorCarrito } from './presentation/componentes/carrito/contexto_carrito.jsx'
import LayoutPrincipal from './presentation/componentes/ui/LayoutPrincipal.jsx'
import PaginaDashboard from './presentation/paginas/PaginaDashboard.jsx'
import PaginaPOS from './presentation/paginas/PaginaPOS.jsx'
import PaginaProductos from './presentation/paginas/PaginaProductos.jsx'
import PaginaVentas from './presentation/paginas/PaginaVentas.jsx'
import PaginaConfiguracion from './presentation/paginas/PaginaConfiguracion.jsx'
import { inicializar_datos_ejemplo } from './infrastructure/base_datos/servicio_bd.js'
import './index.css'

inicializar_datos_ejemplo()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HeroUIProvider>
      <HashRouter>
        <ProveedorCarrito>
          <LayoutPrincipal>
            <Routes>
              <Route path="/"             element={<PaginaPOS />} />
              <Route path="/dashboard"    element={<PaginaDashboard />} />
              <Route path="/productos"    element={<PaginaProductos />} />
              <Route path="/ventas"       element={<PaginaVentas />} />
              <Route path="/configuracion" element={<PaginaConfiguracion />} />
              <Route path="*"             element={<Navigate to="/" replace />} />
            </Routes>
          </LayoutPrincipal>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: '13px',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 8px 24px -4px rgba(0,0,0,0.12)'
              },
              success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
              error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } }
            }}
          />
        </ProveedorCarrito>
      </HashRouter>
    </HeroUIProvider>
  </React.StrictMode>
)
