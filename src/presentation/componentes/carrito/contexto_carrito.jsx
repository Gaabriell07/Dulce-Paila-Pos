// Context del carrito de compras
// Archivo: src/presentation/contextos/contexto_carrito.jsx
// Maneja el estado global del carrito durante una venta

import { createContext, useContext, useReducer, useCallback } from 'react'

// ─── Estado inicial del carrito ───────────────────────────────────────────────
const estado_inicial = {
  items: [],           // Array de { producto, cantidad }
  total: 0,
  cantidad_items: 0
}

// ─── Acciones del reducer ─────────────────────────────────────────────────────
const ACCIONES = {
  AGREGAR_ITEM: 'AGREGAR_ITEM',
  QUITAR_ITEM: 'QUITAR_ITEM',
  ELIMINAR_ITEM: 'ELIMINAR_ITEM',
  VACIAR_CARRITO: 'VACIAR_CARRITO',
  CAMBIAR_CANTIDAD: 'CAMBIAR_CANTIDAD'
}

// ─── Funciones auxiliares ────────────────────────────────────────────────────
function calcular_total(items) {
  return items.reduce((acc, item) => acc + (item.producto.precio * item.cantidad), 0)
}

function calcular_cantidad_items(items) {
  return items.reduce((acc, item) => acc + item.cantidad, 0)
}

// ─── Reducer del carrito ──────────────────────────────────────────────────────
function reductor_carrito(estado, accion) {
  switch (accion.type) {
    case ACCIONES.AGREGAR_ITEM: {
      const producto = accion.payload
      const indice_existente = estado.items.findIndex(
        item => item.producto.id === producto.id
      )

      let nuevos_items
      if (indice_existente >= 0) {
        // El producto ya esta en el carrito, incrementar cantidad
        nuevos_items = estado.items.map((item, idx) =>
          idx === indice_existente
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      } else {
        // Agregar nuevo producto al carrito
        nuevos_items = [...estado.items, { producto, cantidad: 1 }]
      }

      return {
        ...estado,
        items: nuevos_items,
        total: calcular_total(nuevos_items),
        cantidad_items: calcular_cantidad_items(nuevos_items)
      }
    }

    case ACCIONES.QUITAR_ITEM: {
      const producto_id = accion.payload
      const indice = estado.items.findIndex(item => item.producto.id === producto_id)
      if (indice === -1) return estado

      let nuevos_items
      if (estado.items[indice].cantidad === 1) {
        // Eliminar el item si la cantidad llega a 0
        nuevos_items = estado.items.filter(item => item.producto.id !== producto_id)
      } else {
        nuevos_items = estado.items.map(item =>
          item.producto.id === producto_id
            ? { ...item, cantidad: item.cantidad - 1 }
            : item
        )
      }

      return {
        ...estado,
        items: nuevos_items,
        total: calcular_total(nuevos_items),
        cantidad_items: calcular_cantidad_items(nuevos_items)
      }
    }

    case ACCIONES.ELIMINAR_ITEM: {
      const nuevos_items = estado.items.filter(
        item => item.producto.id !== accion.payload
      )
      return {
        ...estado,
        items: nuevos_items,
        total: calcular_total(nuevos_items),
        cantidad_items: calcular_cantidad_items(nuevos_items)
      }
    }

    case ACCIONES.CAMBIAR_CANTIDAD: {
      const { producto_id, nueva_cantidad } = accion.payload
      if (nueva_cantidad <= 0) {
        // Eliminar si la cantidad es 0 o negativa
        const nuevos_items = estado.items.filter(
          item => item.producto.id !== producto_id
        )
        return {
          ...estado,
          items: nuevos_items,
          total: calcular_total(nuevos_items),
          cantidad_items: calcular_cantidad_items(nuevos_items)
        }
      }

      const nuevos_items = estado.items.map(item =>
        item.producto.id === producto_id
          ? { ...item, cantidad: nueva_cantidad }
          : item
      )
      return {
        ...estado,
        items: nuevos_items,
        total: calcular_total(nuevos_items),
        cantidad_items: calcular_cantidad_items(nuevos_items)
      }
    }

    case ACCIONES.VACIAR_CARRITO:
      return estado_inicial

    default:
      return estado
  }
}

// ─── Crear el contexto ────────────────────────────────────────────────────────
const ContextoCarrito = createContext(null)

// ─── Proveedor del carrito ────────────────────────────────────────────────────
export function ProveedorCarrito({ children }) {
  const [estado, despachar] = useReducer(reductor_carrito, estado_inicial)

  const agregar_producto = useCallback((producto) => {
    despachar({ type: ACCIONES.AGREGAR_ITEM, payload: producto })
  }, [])

  const quitar_producto = useCallback((producto_id) => {
    despachar({ type: ACCIONES.QUITAR_ITEM, payload: producto_id })
  }, [])

  const eliminar_producto = useCallback((producto_id) => {
    despachar({ type: ACCIONES.ELIMINAR_ITEM, payload: producto_id })
  }, [])

  const cambiar_cantidad = useCallback((producto_id, nueva_cantidad) => {
    despachar({ type: ACCIONES.CAMBIAR_CANTIDAD, payload: { producto_id, nueva_cantidad } })
  }, [])

  const vaciar_carrito = useCallback(() => {
    despachar({ type: ACCIONES.VACIAR_CARRITO })
  }, [])

  const valor = {
    items: estado.items,
    total: estado.total,
    cantidad_items: estado.cantidad_items,
    agregar_producto,
    quitar_producto,
    eliminar_producto,
    cambiar_cantidad,
    vaciar_carrito
  }

  return (
    <ContextoCarrito.Provider value={valor}>
      {children}
    </ContextoCarrito.Provider>
  )
}

// ─── Hook personalizado para usar el carrito ──────────────────────────────────
export function useCarrito() {
  const contexto = useContext(ContextoCarrito)
  if (!contexto) {
    throw new Error('useCarrito debe usarse dentro de ProveedorCarrito')
  }
  return contexto
}
