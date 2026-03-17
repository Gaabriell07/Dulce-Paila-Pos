// Layout principal con HeroUI
// Archivo: src/presentation/componentes/ui/LayoutPrincipal.jsx

import { NavLink } from 'react-router-dom'
import { Chip, Divider, Tooltip } from '@heroui/react'
import { ShoppingCart, Package, BarChart3, IceCream2, LayoutDashboard, Settings } from 'lucide-react'

const ELEMENTOS_MENU = [
  { ruta: '/dashboard',     icono: LayoutDashboard, etiqueta: 'Dashboard' },
  { ruta: '/',              icono: ShoppingCart,    etiqueta: 'Punto de Venta' },
  { ruta: '/productos',     icono: Package,         etiqueta: 'Productos' },
  { ruta: '/ventas',        icono: BarChart3,       etiqueta: 'Ventas' },
  { ruta: '/configuracion', icono: Settings,        etiqueta: 'Configuracion' },
]

export default function LayoutPrincipal({ children }) {
  const en_electron = typeof window !== 'undefined' && !!window.electronAPI

  return (
    <div className="flex h-screen bg-default-50 overflow-hidden">

      {/* ── Sidebar con HeroUI ────────────────────────────────────────────── */}
      <aside className="w-60 bg-background border-r border-divider flex flex-col shrink-0">

        {/* Logo de la heladeria */}
        <div className="px-4 py-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-700 flex items-center justify-center shadow-lg shadow-primary/25 flex-shrink-0">
            <IceCream2 size={20} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">El Glaciar</p>
            <Chip color="success" variant="flat" size="sm" className="h-4 text-[10px] mt-0.5">
              Sistema POS
            </Chip>
          </div>
        </div>

        <Divider />

        {/* Items de navegacion */}
        <nav className="flex-1 px-2 py-3 space-y-0.5">
          <p className="text-[10px] font-bold text-default-400 uppercase tracking-widest px-3 pb-2">
            Navegacion
          </p>

          {ELEMENTOS_MENU.map(({ ruta, icono: Icono, etiqueta }) => (
            <NavLink
              key={ruta}
              to={ruta}
              end={ruta === '/' || ruta === '/dashboard'}
            >
              {({ isActive }) => (
                <div className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer
                  transition-all duration-150 select-none
                  ${isActive
                    ? 'bg-primary-50 border border-primary-100 text-primary-700'
                    : 'border border-transparent text-default-500 hover:bg-default-100 hover:text-default-800'
                  }
                `}>
                  <div className={`
                    w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
                    transition-colors duration-150
                    ${isActive
                      ? 'bg-primary text-white shadow-sm shadow-primary/40'
                      : 'bg-default-100 text-default-500'
                    }
                  `}>
                    <Icono size={15} />
                  </div>
                  <span className={`text-[13px] font-semibold flex-1 ${isActive ? 'text-primary-700' : ''}`}>
                    {etiqueta}
                  </span>
                  {isActive && (
                    <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                  )}
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        <Divider />

        {/* Pie del sidebar */}
        <div className="px-4 py-3 flex items-center justify-between">
          <Chip
            color={en_electron ? 'success' : 'warning'}
            variant="dot"
            size="sm"
            className="text-[10px]"
          >
            {en_electron ? 'Offline activo' : 'Modo demo'}
          </Chip>
          <span className="text-[10px] text-default-300">v1.0.0</span>
        </div>
      </aside>

      {/* ── Area principal ────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {children}
      </div>
    </div>
  )
}
