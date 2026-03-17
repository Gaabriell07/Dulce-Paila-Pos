// TarjetaProducto — corregida: sin button dentro de button
// El error era: Card isPressable (= button) + Button interno = button anidado
// Solucion: div clickeable en lugar de Card isPressable
// Archivo: src/presentation/componentes/productos/TarjetaProducto.jsx

import { Chip } from '@heroui/react'
import { ShoppingCart, AlertCircle } from 'lucide-react'
import { useCarrito } from '../carrito/contexto_carrito.jsx'

const GRADIENTES = {
  'Clasicos':   'from-amber-400 to-orange-500',
  'Tropicales': 'from-orange-400 to-yellow-400',
  'Premium':    'from-emerald-400 to-teal-500',
  'Especiales': 'from-purple-400 to-pink-500',
  'Paletas':    'from-pink-400 to-rose-500',
  'Bebidas':    'from-sky-400 to-cyan-500',
  'Importados': 'from-slate-400 to-gray-500',
  'General':    'from-indigo-400 to-blue-500',
}

const EMOJIS = {
  'Clasicos':'🍦','Tropicales':'🥭','Premium':'✨',
  'Especiales':'🍨','Paletas':'🍭','Bebidas':'🥤',
  'Importados':'📦','General':'🍧'
}

export default function TarjetaProducto({ producto }) {
  const { agregar_producto } = useCarrito()
  const sin_stock = producto.stock === 0
  const stock_bajo = !sin_stock && producto.stock <= 5
  const gradiente = GRADIENTES[producto.categoria] || GRADIENTES['General']
  const emoji = producto.emoji || EMOJIS[producto.categoria] || '🍧'

  function manejar_click() {
    if (sin_stock) return
    agregar_producto(producto)
  }

  return (
    // div en lugar de Card isPressable para evitar el button-dentro-de-button
    <div
      onClick={manejar_click}
      className={`
        bg-background rounded-2xl border border-default-200 overflow-hidden
        shadow-sm select-none transition-all duration-150
        ${sin_stock
          ? 'opacity-50 cursor-not-allowed'
          : 'cursor-pointer hover:scale-[1.02] hover:shadow-md active:scale-[0.97]'
        }
      `}
    >
      {/* Imagen / avatar del producto */}
      <div className={`h-36 bg-gradient-to-br ${gradiente} relative overflow-hidden flex items-center justify-center`}>
        {producto.imagen_ruta ? (
          <img
            src={producto.imagen_ruta}
            alt={producto.nombre}
            className="w-full h-full object-cover"
            onError={e => { e.target.style.display = 'none' }}
          />
        ) : (
          <span className="text-5xl drop-shadow select-none">{emoji}</span>
        )}

        {/* Badge de categoria */}
        <div className="absolute bottom-2 left-2">
          <Chip
            size="sm"
            className="bg-black/30 text-white text-[10px] border-0 backdrop-blur-sm h-5"
          >
            {producto.categoria}
          </Chip>
        </div>

        {/* Badge de stock bajo */}
        {stock_bajo && (
          <div className="absolute top-2 right-2 bg-warning text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            Ultimas {producto.stock}
          </div>
        )}

        {/* Badge de agotado */}
        {sin_stock && (
          <div className="absolute top-2 right-2 bg-danger text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            <AlertCircle size={9} />
            Agotado
          </div>
        )}
      </div>

      {/* Info del producto */}
      <div className="p-3">
        <p className="text-sm font-semibold text-foreground leading-tight mb-2 line-clamp-2 min-h-[36px]">
          {producto.nombre}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-base font-bold text-primary">
            S/ {producto.precio.toFixed(2)}
          </span>

          {/* Boton de agregar — es un button independiente, no anidado */}
          {!sin_stock && (
            <button
              onClick={e => { e.stopPropagation(); manejar_click() }}
              className="
                w-8 h-8 rounded-full bg-primary hover:bg-primary-600
                flex items-center justify-center text-white
                transition-colors duration-150 shadow-sm shadow-primary/30
                active:scale-90
              "
              type="button"
              aria-label={`Agregar ${producto.nombre} al carrito`}
            >
              <ShoppingCart size={14} />
            </button>
          )}
        </div>

        <p className="text-[11px] text-default-400 mt-1.5">
          {sin_stock ? 'Sin stock disponible' : `${producto.stock} disponibles`}
        </p>
      </div>
    </div>
  )
}
