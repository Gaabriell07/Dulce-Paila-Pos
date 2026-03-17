// PaginaPOS — limpia, modal cobrar usa Portal a través de ModalConfirmarVenta
// Archivo: src/presentation/paginas/PaginaPOS.jsx

import { useState, useEffect, useMemo } from 'react'
import { Button, Chip, ScrollShadow, Spinner } from '@heroui/react'
import { Search, RefreshCw, SlidersHorizontal, X } from 'lucide-react'
import TarjetaProducto from '../componentes/productos/TarjetaProducto.jsx'
import PanelCarrito from '../componentes/carrito/PanelCarrito.jsx'
import ModalConfirmarVenta from '../componentes/ventas/ModalConfirmarVenta.jsx'
import { obtener_productos, obtener_categorias } from '../../infrastructure/base_datos/servicio_bd.js'

export default function PaginaPOS() {
  const [productos,        set_productos]        = useState([])
  const [categorias,       set_categorias]       = useState(['Todas'])
  const [categoria_activa, set_categoria_activa] = useState('Todas')
  const [busqueda,         set_busqueda]         = useState('')
  const [modal_venta,      set_modal_venta]      = useState(false)
  const [cargando,         set_cargando]         = useState(true)

  useEffect(() => { cargar() }, [])

  function cargar() {
    set_cargando(true)
    try {
      set_productos(obtener_productos())
      set_categorias(obtener_categorias())
    } catch (e) {
      console.error(e)
    } finally {
      set_cargando(false)
    }
  }

  const filtrados = useMemo(() => productos.filter(p => {
    const ok_txt = p.nombre.toLowerCase().includes(busqueda.toLowerCase())
    const ok_cat = categoria_activa === 'Todas' || p.categoria === categoria_activa
    return ok_txt && ok_cat
  }), [productos, busqueda, categoria_activa])

  return (
    <div className="flex h-full overflow-hidden">

      {/* ── Zona central de productos ──────────────────────────────────── */}
      <main className="flex-1 flex flex-col overflow-hidden">

        {/* Barra de filtros */}
        <div className="bg-background border-b border-divider px-5 py-3 flex-shrink-0">
          <div className="flex items-center gap-3">

            {/* Buscador */}
            <div className="relative flex-shrink-0">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-default-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar producto..."
                value={busqueda}
                onChange={e => set_busqueda(e.target.value)}
                className="campo-input pl-9 pr-8 py-2 text-sm h-9 w-52"
              />
              {busqueda && (
                <button
                  onClick={() => set_busqueda('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-default-400 hover:text-default-600"
                  type="button"
                  aria-label="Limpiar busqueda"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="w-px h-5 bg-divider flex-shrink-0" />

            {/* Filtros de categoría */}
            <ScrollShadow orientation="horizontal" className="flex-1 flex items-center gap-1.5 overflow-x-auto min-w-0" hideScrollBar>
              <SlidersHorizontal size={13} className="text-default-400 flex-shrink-0 mr-1" />
              {categorias.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => set_categoria_activa(cat)}
                  className={`
                    px-3 py-1 rounded-full text-xs font-semibold flex-shrink-0
                    transition-all duration-150 border
                    ${categoria_activa === cat
                      ? 'bg-primary text-white border-primary shadow-sm shadow-primary/25'
                      : 'bg-default-100 text-default-600 border-transparent hover:bg-default-200'
                    }
                  `}
                >
                  {cat}
                </button>
              ))}
            </ScrollShadow>

            <Button isIconOnly variant="light" size="sm" onPress={cargar} className="text-default-400 flex-shrink-0" aria-label="Recargar productos">
              <RefreshCw size={14} />
            </Button>
          </div>
        </div>

        {/* Grid de productos */}
        <ScrollShadow className="flex-1 overflow-y-auto p-5 bg-default-50">
          {cargando ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
              <Spinner color="primary" size="lg" />
              <p className="text-sm text-default-400">Cargando productos...</p>
            </div>
          ) : filtrados.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64">
              <Search size={40} className="mb-3 text-default-200" />
              <p className="font-semibold text-default-500">Sin resultados</p>
              <p className="text-sm mt-1 text-default-400">
                {busqueda ? `No hay productos con "${busqueda}"` : 'No hay productos en esta categoria'}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filtrados.map(p => <TarjetaProducto key={p.id} producto={p} />)}
              </div>
              <p className="text-xs text-default-300 text-center mt-5">
                {filtrados.length} producto{filtrados.length !== 1 ? 's' : ''}
              </p>
            </>
          )}
        </ScrollShadow>
      </main>

      {/* ── Panel carrito ──────────────────────────────────────────────── */}
      <PanelCarrito al_confirmar_venta={() => set_modal_venta(true)} />

      {/* ── Modal cobrar — usa Portal internamente ─────────────────────── */}
      <ModalConfirmarVenta
        abierto={modal_venta}
        al_cerrar={() => set_modal_venta(false)}
        al_completar={cargar}
      />
    </div>
  )
}
