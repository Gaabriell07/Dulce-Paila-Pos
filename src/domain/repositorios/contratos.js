// Contratos (interfaces) de repositorios del dominio
// Archivo: src/domain/repositorios/contratos.js
// Define los metodos que deben implementar los repositorios de infraestructura

// ─── Contrato Repositorio Producto ────────────────────────────────────────────
// Define que operaciones se pueden hacer con productos
export class RepositorioProducto {
  async obtener_todos() {
    throw new Error('Metodo obtener_todos no implementado')
  }

  async obtener_por_id(id) {
    throw new Error('Metodo obtener_por_id no implementado')
  }

  async obtener_por_categoria(categoria) {
    throw new Error('Metodo obtener_por_categoria no implementado')
  }

  async crear(producto) {
    throw new Error('Metodo crear no implementado')
  }

  async actualizar(id, datos) {
    throw new Error('Metodo actualizar no implementado')
  }

  async eliminar(id) {
    throw new Error('Metodo eliminar no implementado')
  }

  async reducir_stock(id, cantidad) {
    throw new Error('Metodo reducir_stock no implementado')
  }

  async crear_muchos(productos) {
    throw new Error('Metodo crear_muchos no implementado')
  }
}

// ─── Contrato Repositorio Venta ───────────────────────────────────────────────
// Define que operaciones se pueden hacer con ventas
export class RepositorioVenta {
  async obtener_todas() {
    throw new Error('Metodo obtener_todas no implementado')
  }

  async obtener_por_id(id) {
    throw new Error('Metodo obtener_por_id no implementado')
  }

  async crear(venta, detalle_items) {
    throw new Error('Metodo crear no implementado')
  }

  async obtener_ventas_hoy() {
    throw new Error('Metodo obtener_ventas_hoy no implementado')
  }
}
