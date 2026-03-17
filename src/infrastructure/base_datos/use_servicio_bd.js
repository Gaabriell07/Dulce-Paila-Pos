// Hook personalizado: useServicioBD
// Archivo: src/infrastructure/base_datos/use_servicio_bd.js
// Detecta automaticamente si el app corre en Electron o en navegador
// y usa la fuente de datos correcta en cada caso

// ─── Detectar si estamos en Electron ─────────────────────────────────────────
export const es_electron = typeof window !== 'undefined' && !!window.electronAPI

// ─── Obtener productos ────────────────────────────────────────────────────────
export async function obtener_productos_bd() {
  if (es_electron) {
    return window.electronAPI.bd_obtener_productos()
  }
  // Fallback a localStorage
  const { obtener_productos } = await import('./servicio_bd.js')
  return obtener_productos()
}

// ─── Crear producto ───────────────────────────────────────────────────────────
export async function crear_producto_bd(datos) {
  if (es_electron) {
    return window.electronAPI.bd_crear_producto(datos)
  }
  const { crear_producto } = await import('./servicio_bd.js')
  return crear_producto(datos)
}

// ─── Actualizar producto ──────────────────────────────────────────────────────
export async function actualizar_producto_bd(id, datos) {
  if (es_electron) {
    return window.electronAPI.bd_actualizar_producto(id, datos)
  }
  const { actualizar_producto } = await import('./servicio_bd.js')
  return actualizar_producto(id, datos)
}

// ─── Eliminar producto ────────────────────────────────────────────────────────
export async function eliminar_producto_bd(id) {
  if (es_electron) {
    return window.electronAPI.bd_eliminar_producto(id)
  }
  const { eliminar_producto } = await import('./servicio_bd.js')
  return eliminar_producto(id)
}

// ─── Registrar venta ──────────────────────────────────────────────────────────
export async function registrar_venta_bd(items_carrito) {
  if (es_electron) {
    // Preparar datos para enviar al proceso principal
    const total = items_carrito.reduce(
      (acc, item) => acc + item.producto.precio * item.cantidad, 0
    )
    const venta = { total, cajero: 'Cajero' }
    const detalle = items_carrito.map(item => ({
      producto_id: item.producto.id,
      producto_nombre: item.producto.nombre,
      cantidad: item.cantidad,
      precio_unitario: item.producto.precio,
      subtotal: item.producto.precio * item.cantidad
    }))
    return window.electronAPI.bd_registrar_venta(venta, detalle)
  }

  const { registrar_venta } = await import('./servicio_bd.js')
  return registrar_venta(items_carrito)
}

// ─── Obtener ventas ───────────────────────────────────────────────────────────
export async function obtener_ventas_bd() {
  if (es_electron) {
    return window.electronAPI.bd_obtener_ventas()
  }
  const { obtener_ventas } = await import('./servicio_bd.js')
  return obtener_ventas()
}

// ─── Obtener estadisticas del dia ─────────────────────────────────────────────
export async function obtener_estadisticas_bd() {
  if (es_electron) {
    return window.electronAPI.bd_estadisticas_hoy()
  }
  const { obtener_estadisticas_hoy } = await import('./servicio_bd.js')
  return obtener_estadisticas_hoy()
}

// ─── Importar productos masivamente ──────────────────────────────────────────
export async function importar_productos_bd(lista_productos) {
  if (es_electron) {
    return window.electronAPI.bd_importar_productos(lista_productos)
  }
  const { importar_productos_masivo } = await import('./servicio_bd.js')
  return importar_productos_masivo(lista_productos)
}
