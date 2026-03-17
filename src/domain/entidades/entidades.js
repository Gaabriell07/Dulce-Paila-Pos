// Entidades del dominio del negocio
// Archivo: src/domain/entidades/entidades.js
// Define las estructuras de datos principales del sistema

// ─── Entidad Producto ──────────────────────────────────────────────────────────
// Representa un producto de la heladeria con todos sus atributos
export class Producto {
  constructor({
    id = null,
    nombre,
    precio,
    stock = 0,
    imagen_ruta = null,
    categoria = 'General',
    activo = true,
    creado_en = new Date(),
    actualizado_en = new Date()
  }) {
    this.id = id
    this.nombre = nombre
    this.precio = precio
    this.stock = stock
    this.imagen_ruta = imagen_ruta
    this.categoria = categoria
    this.activo = activo
    this.creado_en = creado_en
    this.actualizado_en = actualizado_en
  }

  // Verificar si hay stock disponible
  tiene_stock() {
    return this.stock > 0
  }

  // Calcular precio formateado en moneda local
  precio_formateado() {
    return `S/ ${this.precio.toFixed(2)}`
  }
}

// ─── Entidad Item del Carrito ─────────────────────────────────────────────────
// Representa un producto agregado al carrito de ventas
export class ItemCarrito {
  constructor({ producto, cantidad = 1 }) {
    this.producto = producto
    this.cantidad = cantidad
  }

  // Calcular subtotal del item
  get subtotal() {
    return this.producto.precio * this.cantidad
  }

  // Subtotal formateado
  subtotal_formateado() {
    return `S/ ${this.subtotal.toFixed(2)}`
  }
}

// ─── Entidad Venta ────────────────────────────────────────────────────────────
// Representa una venta completa registrada en el sistema
export class Venta {
  constructor({
    id = null,
    total,
    fecha = new Date(),
    estado = 'completada',
    cajero = null,
    detalle_ventas = []
  }) {
    this.id = id
    this.total = total
    this.fecha = fecha
    this.estado = estado
    this.cajero = cajero
    this.detalle_ventas = detalle_ventas
  }

  // Total formateado en moneda
  total_formateado() {
    return `S/ ${this.total.toFixed(2)}`
  }
}

// ─── Entidad Detalle Venta ────────────────────────────────────────────────────
// Representa una linea dentro del detalle de una venta
export class DetalleVenta {
  constructor({
    id = null,
    venta_id,
    producto_id,
    cantidad,
    precio_unitario,
    subtotal
  }) {
    this.id = id
    this.venta_id = venta_id
    this.producto_id = producto_id
    this.cantidad = cantidad
    this.precio_unitario = precio_unitario
    this.subtotal = subtotal
  }
}
