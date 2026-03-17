// PanelCarrito — badge propio (sin HeroUI Badge que aparecía en lugar raro)
// Archivo: src/presentation/componentes/carrito/PanelCarrito.jsx

import { Button, Divider, ScrollShadow, Chip } from '@heroui/react'
import { ShoppingCart, Trash2, Plus, Minus, X, Receipt } from 'lucide-react'
import { useCarrito } from './contexto_carrito.jsx'

export default function PanelCarrito({ al_confirmar_venta }) {
  const {
    items, total, cantidad_items,
    agregar_producto, quitar_producto,
    eliminar_producto, vaciar_carrito
  } = useCarrito()

  const carrito_vacio = items.length === 0

  return (
    <aside className="w-80 bg-background border-l border-divider flex flex-col h-full flex-shrink-0">

      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="px-4 py-3 bg-default-50 border-b border-divider flex-shrink-0">
        <div className="flex items-center justify-between">

          {/* Icono + titulo + contador — sin HeroUI Badge para evitar posición rara */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm shadow-primary/30">
                <ShoppingCart size={16} className="text-white" />
              </div>
              {/* Badge numérico propio, posicionado con CSS normal */}
              {cantidad_items > 0 && (
                <span className="
                  absolute -top-1.5 -right-1.5
                  min-w-[18px] h-[18px] px-1
                  bg-danger text-white text-[10px] font-bold
                  rounded-full flex items-center justify-center
                  leading-none
                ">
                  {cantidad_items > 99 ? '99+' : cantidad_items}
                </span>
              )}
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">Carrito</p>
              <p className="text-[11px] text-default-400">
                {carrito_vacio ? 'Vacio' : `${cantidad_items} item${cantidad_items !== 1 ? 's' : ''}`}
              </p>
            </div>
          </div>

          {/* Boton vaciar */}
          {!carrito_vacio && (
            <Button
              isIconOnly
              variant="light"
              size="sm"
              color="danger"
              onPress={vaciar_carrito}
              aria-label="Vaciar carrito"
            >
              <X size={15} />
            </Button>
          )}
        </div>
      </div>

      {/* ── Lista de items ────────────────────────────────────────────── */}
      {carrito_vacio ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-14 h-14 rounded-full bg-default-100 flex items-center justify-center mb-3">
            <ShoppingCart size={24} className="text-default-300" />
          </div>
          <p className="text-sm font-semibold text-default-500">Carrito vacio</p>
          <p className="text-xs text-default-300 mt-1 leading-relaxed">
            Haz clic en un producto<br />para agregarlo
          </p>
        </div>
      ) : (
        <ScrollShadow className="flex-1 overflow-y-auto px-2 py-2" hideScrollBar>
          <div className="space-y-0.5">
            {items.map(item => (
              <FilaItem
                key={item.producto.id}
                item={item}
                al_incrementar={() => agregar_producto(item.producto)}
                al_decrementar={() => quitar_producto(item.producto.id)}
                al_eliminar={() => eliminar_producto(item.producto.id)}
              />
            ))}
          </div>
        </ScrollShadow>
      )}

      {/* ── Footer: total y cobrar ────────────────────────────────────── */}
      {!carrito_vacio && (
        <div className="flex-shrink-0 border-t border-divider">
          <div className="p-4 space-y-3 bg-default-50">

            {/* Línea de subtotal */}
            <div className="flex justify-between items-center text-xs text-default-400">
              <span>{cantidad_items} item{cantidad_items !== 1 ? 's' : ''}</span>
              <span>S/ {total.toFixed(2)}</span>
            </div>

            <Divider />

            {/* Total grande */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-foreground">Total</span>
              <span className="text-2xl font-bold text-foreground">
                S/ {total.toFixed(2)}
              </span>
            </div>

            {/* Boton cobrar */}
            <Button
              color="primary"
              fullWidth
              radius="lg"
              onPress={al_confirmar_venta}
              className="font-bold text-sm h-12 shadow-md shadow-primary/25"
              startContent={<Receipt size={17} />}
            >
              Cobrar &nbsp; S/ {total.toFixed(2)}
            </Button>
          </div>
        </div>
      )}
    </aside>
  )
}

// ─── Fila de un ítem dentro del carrito ──────────────────────────────────────
function FilaItem({ item, al_incrementar, al_decrementar, al_eliminar }) {
  const { producto, cantidad } = item

  return (
    <div className="flex items-center gap-2 px-2 py-2.5 rounded-xl hover:bg-default-100 transition-colors group">

      {/* Info del producto */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-foreground truncate">
          {producto.nombre}
        </p>
        <p className="text-[11px] text-default-400 mt-0.5">
          S/ {producto.precio.toFixed(2)} c/u
        </p>
      </div>

      {/* Controles de cantidad */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          onClick={al_decrementar}
          type="button"
          className="
            w-6 h-6 rounded-full border border-default-300
            flex items-center justify-center
            text-default-500 hover:border-primary hover:text-primary
            transition-colors duration-150 flex-shrink-0
          "
          aria-label="Reducir cantidad"
        >
          <Minus size={10} />
        </button>

        <span className="text-sm font-bold text-foreground w-5 text-center flex-shrink-0">
          {cantidad}
        </span>

        <button
          onClick={al_incrementar}
          type="button"
          className="
            w-6 h-6 rounded-full border border-default-300
            flex items-center justify-center
            text-default-500 hover:border-primary hover:text-primary
            transition-colors duration-150 flex-shrink-0
          "
          aria-label="Aumentar cantidad"
        >
          <Plus size={10} />
        </button>
      </div>

      {/* Subtotal */}
      <div className="flex flex-col items-end flex-shrink-0 min-w-[52px]">
        <span className="text-sm font-bold text-primary">
          S/ {(producto.precio * cantidad).toFixed(2)}
        </span>
        <button
          onClick={al_eliminar}
          type="button"
          className="
            mt-0.5 text-default-300 hover:text-danger
            transition-colors duration-150
            opacity-0 group-hover:opacity-100
          "
          aria-label={`Eliminar ${producto.nombre} del carrito`}
        >
          <Trash2 size={11} />
        </button>
      </div>
    </div>
  )
}
