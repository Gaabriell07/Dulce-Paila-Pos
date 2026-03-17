// Servicio de persistencia para el frontend
// Archivo: src/infrastructure/base_datos/servicio_bd.js
// Abstrae las operaciones de base de datos usando localStorage como almacenamiento
// En produccion con Electron, esto se reemplaza por llamadas IPC a SQLite real

// ─── Claves de almacenamiento ─────────────────────────────────────────────────
const CLAVE_PRODUCTOS = 'heladeria_productos'
const CLAVE_VENTAS = 'heladeria_ventas'
const CLAVE_DETALLE_VENTAS = 'heladeria_detalle_ventas'
const CLAVE_CONTADOR = 'heladeria_contadores'

// ─── Utilidades de almacenamiento ────────────────────────────────────────────

function leer_datos(clave) {
  try {
    const datos = localStorage.getItem(clave)
    return datos ? JSON.parse(datos) : []
  } catch {
    return []
  }
}

function guardar_datos(clave, datos) {
  localStorage.setItem(clave, JSON.stringify(datos))
}

function obtener_siguiente_id(tipo) {
  const contadores = JSON.parse(localStorage.getItem(CLAVE_CONTADOR) || '{}')
  contadores[tipo] = (contadores[tipo] || 0) + 1
  localStorage.setItem(CLAVE_CONTADOR, JSON.stringify(contadores))
  return contadores[tipo]
}

// ─── Inicializar con datos de ejemplo ────────────────────────────────────────
export function inicializar_datos_ejemplo() {
  const productos = leer_datos(CLAVE_PRODUCTOS)
  if (productos.length > 0) return // Ya tiene datos

  const productos_ejemplo = [
    {
      id: 1,
      nombre: 'Helado de Chocolate',
      precio: 5.00,
      stock: 30,
      imagen_ruta: null,
      categoria: 'Clasicos',
      activo: true,
      emoji: '🍫',
      color: '#7B2D00'
    },
    {
      id: 2,
      nombre: 'Helado de Vainilla',
      precio: 4.50,
      stock: 25,
      imagen_ruta: null,
      categoria: 'Clasicos',
      activo: true,
      emoji: '🍦',
      color: '#F5E642'
    },
    {
      id: 3,
      nombre: 'Helado de Fresa',
      precio: 4.50,
      stock: 20,
      imagen_ruta: null,
      categoria: 'Clasicos',
      activo: true,
      emoji: '🍓',
      color: '#FF4B6E'
    },
    {
      id: 4,
      nombre: 'Helado de Mango',
      precio: 5.50,
      stock: 15,
      imagen_ruta: null,
      categoria: 'Tropicales',
      activo: true,
      emoji: '🥭',
      color: '#FF8C00'
    },
    {
      id: 5,
      nombre: 'Helado de Pistacho',
      precio: 6.00,
      stock: 12,
      imagen_ruta: null,
      categoria: 'Premium',
      activo: true,
      emoji: '🌿',
      color: '#8FBC8F'
    },
    {
      id: 6,
      nombre: 'Sundae Especial',
      precio: 8.50,
      stock: 10,
      imagen_ruta: null,
      categoria: 'Especiales',
      activo: true,
      emoji: '🍨',
      color: '#9B59B6'
    },
    {
      id: 7,
      nombre: 'Banana Split',
      precio: 9.00,
      stock: 8,
      imagen_ruta: null,
      categoria: 'Especiales',
      activo: true,
      emoji: '🍌',
      color: '#F4D03F'
    },
    {
      id: 8,
      nombre: 'Helado de Lucuma',
      precio: 5.50,
      stock: 18,
      imagen_ruta: null,
      categoria: 'Tropicales',
      activo: true,
      emoji: '🟡',
      color: '#D4A017'
    },
    {
      id: 9,
      nombre: 'Copa de Tres Sabores',
      precio: 7.00,
      stock: 20,
      imagen_ruta: null,
      categoria: 'Especiales',
      activo: true,
      emoji: '🍧',
      color: '#E74C3C'
    },
    {
      id: 10,
      nombre: 'Paleta de Chocolate',
      precio: 3.00,
      stock: 40,
      imagen_ruta: null,
      categoria: 'Paletas',
      activo: true,
      emoji: '🍫',
      color: '#6D4C41'
    },
    {
      id: 11,
      nombre: 'Paleta de Fresa',
      precio: 3.00,
      stock: 35,
      imagen_ruta: null,
      categoria: 'Paletas',
      activo: true,
      emoji: '🍓',
      color: '#E91E63'
    },
    {
      id: 12,
      nombre: 'Milkshake de Oreo',
      precio: 7.50,
      stock: 15,
      imagen_ruta: null,
      categoria: 'Bebidas',
      activo: true,
      emoji: '🥛',
      color: '#37474F'
    }
  ]

  const contador = { productos: 12, ventas: 0, detalle_ventas: 0 }
  guardar_datos(CLAVE_PRODUCTOS, productos_ejemplo)
  localStorage.setItem(CLAVE_CONTADOR, JSON.stringify(contador))
}

// ─── CRUD Productos ───────────────────────────────────────────────────────────

export function obtener_productos() {
  return leer_datos(CLAVE_PRODUCTOS).filter(p => p.activo)
}

export function obtener_producto_por_id(id) {
  return leer_datos(CLAVE_PRODUCTOS).find(p => p.id === id) || null
}

export function obtener_categorias() {
  const productos = leer_datos(CLAVE_PRODUCTOS)
  const categorias = [...new Set(productos.map(p => p.categoria))]
  return ['Todas', ...categorias]
}

export function crear_producto(datos_producto) {
  const productos = leer_datos(CLAVE_PRODUCTOS)
  const nuevo_producto = {
    id: obtener_siguiente_id('productos'),
    nombre: datos_producto.nombre,
    precio: parseFloat(datos_producto.precio),
    stock: parseInt(datos_producto.stock) || 0,
    imagen_ruta: datos_producto.imagen_ruta || null,
    categoria: datos_producto.categoria || 'General',
    activo: true,
    creado_en: new Date().toISOString(),
    actualizado_en: new Date().toISOString()
  }
  productos.push(nuevo_producto)
  guardar_datos(CLAVE_PRODUCTOS, productos)
  return nuevo_producto
}

export function actualizar_producto(id, datos) {
  const productos = leer_datos(CLAVE_PRODUCTOS)
  const indice = productos.findIndex(p => p.id === id)
  if (indice === -1) throw new Error('Producto no encontrado')

  productos[indice] = {
    ...productos[indice],
    ...datos,
    id,
    actualizado_en: new Date().toISOString()
  }
  guardar_datos(CLAVE_PRODUCTOS, productos)
  return productos[indice]
}

export function eliminar_producto(id) {
  const productos = leer_datos(CLAVE_PRODUCTOS)
  const indice = productos.findIndex(p => p.id === id)
  if (indice === -1) throw new Error('Producto no encontrado')

  productos[indice].activo = false // Eliminacion logica
  guardar_datos(CLAVE_PRODUCTOS, productos)
  return true
}

export function reducir_stock_producto(id, cantidad) {
  const productos = leer_datos(CLAVE_PRODUCTOS)
  const producto = productos.find(p => p.id === id)
  if (!producto) throw new Error('Producto no encontrado')
  if (producto.stock < cantidad) throw new Error(`Stock insuficiente para ${producto.nombre}`)

  producto.stock -= cantidad
  producto.actualizado_en = new Date().toISOString()
  guardar_datos(CLAVE_PRODUCTOS, productos)
  return producto
}

export function importar_productos_masivo(lista_productos) {
  const productos = leer_datos(CLAVE_PRODUCTOS)
  const nuevos = lista_productos.map(datos => ({
    id: obtener_siguiente_id('productos'),
    nombre: datos.nombre,
    precio: parseFloat(datos.precio),
    stock: parseInt(datos.stock) || 0,
    imagen_ruta: datos.imagen_ruta || null,
    categoria: datos.categoria || 'Importados',
    activo: true,
    creado_en: new Date().toISOString(),
    actualizado_en: new Date().toISOString()
  }))
  const todos = [...productos, ...nuevos]
  guardar_datos(CLAVE_PRODUCTOS, todos)
  return nuevos
}

// ─── CRUD Ventas ──────────────────────────────────────────────────────────────

export function registrar_venta(items_carrito) {
  // Calcular total
  const total = items_carrito.reduce((acc, item) => acc + (item.producto.precio * item.cantidad), 0)

  // Crear la venta
  const venta_id = obtener_siguiente_id('ventas')
  const nueva_venta = {
    id: venta_id,
    total,
    fecha: new Date().toISOString(),
    estado: 'completada',
    cajero: 'Cajero'
  }

  // Crear detalle de la venta
  const detalle_ventas = leer_datos(CLAVE_DETALLE_VENTAS)
  const nuevos_detalles = items_carrito.map(item => ({
    id: obtener_siguiente_id('detalle_ventas'),
    venta_id,
    producto_id: item.producto.id,
    producto_nombre: item.producto.nombre,
    cantidad: item.cantidad,
    precio_unitario: item.producto.precio,
    subtotal: item.producto.precio * item.cantidad
  }))

  // Reducir stock de cada producto
  items_carrito.forEach(item => {
    reducir_stock_producto(item.producto.id, item.cantidad)
  })

  // Guardar venta y detalles
  const ventas = leer_datos(CLAVE_VENTAS)
  ventas.push(nueva_venta)
  guardar_datos(CLAVE_VENTAS, ventas)
  guardar_datos(CLAVE_DETALLE_VENTAS, [...detalle_ventas, ...nuevos_detalles])

  return {
    venta: nueva_venta,
    detalle: nuevos_detalles
  }
}

export function obtener_ventas() {
  const ventas = leer_datos(CLAVE_VENTAS)
  const detalles = leer_datos(CLAVE_DETALLE_VENTAS)

  return ventas.map(venta => ({
    ...venta,
    detalle_ventas: detalles.filter(d => d.venta_id === venta.id)
  })).reverse()
}

export function obtener_estadisticas_hoy() {
  const ventas = leer_datos(CLAVE_VENTAS)
  const hoy = new Date().toDateString()

  const ventas_hoy = ventas.filter(v => new Date(v.fecha).toDateString() === hoy)
  const total_hoy = ventas_hoy.reduce((acc, v) => acc + v.total, 0)
  const cantidad_ventas = ventas_hoy.length

  return {
    total_hoy,
    cantidad_ventas,
    promedio: cantidad_ventas > 0 ? total_hoy / cantidad_ventas : 0
  }
}
