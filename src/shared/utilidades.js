// Utilidades compartidas del sistema
// Archivo: src/shared/utilidades.js
// Funciones puras de uso general en toda la aplicacion

// ─── Formateo de moneda ───────────────────────────────────────────────────────
export function formatear_moneda(valor, simbolo = 'S/') {
  if (typeof valor !== 'number' || isNaN(valor)) return `${simbolo} 0.00`
  return `${simbolo} ${valor.toFixed(2)}`
}

// ─── Formateo de fechas ───────────────────────────────────────────────────────
export function formatear_fecha_completa(fecha_iso) {
  return new Date(fecha_iso).toLocaleDateString('es-PE', {
    year: 'numeric', month: 'long', day: 'numeric'
  })
}

export function formatear_fecha_corta(fecha_iso) {
  return new Date(fecha_iso).toLocaleDateString('es-PE', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
}

export function formatear_hora(fecha_iso) {
  return new Date(fecha_iso).toLocaleTimeString('es-PE', {
    hour: '2-digit', minute: '2-digit'
  })
}

export function formatear_fecha_hora(fecha_iso) {
  const fecha = new Date(fecha_iso)
  const hoy = new Date()
  const es_hoy = fecha.toDateString() === hoy.toDateString()
  if (es_hoy) return `Hoy ${formatear_hora(fecha_iso)}`
  return `${formatear_fecha_corta(fecha_iso)} ${formatear_hora(fecha_iso)}`
}

// ─── Formateo de numeros de documento ────────────────────────────────────────
export function formatear_numero_recibo(id, digitos = 6) {
  return `#${String(id).padStart(digitos, '0')}`
}

// ─── Colores por categoria ────────────────────────────────────────────────────
const MAPA_COLORES_CATEGORIA = {
  'Clasicos':   'from-amber-400 to-orange-500',
  'Tropicales': 'from-orange-400 to-yellow-500',
  'Premium':    'from-emerald-400 to-teal-500',
  'Especiales': 'from-purple-400 to-pink-500',
  'Paletas':    'from-pink-400 to-rose-500',
  'Bebidas':    'from-blue-400 to-cyan-500',
  'Importados': 'from-gray-400 to-slate-500',
  'General':    'from-indigo-400 to-blue-500'
}

export function obtener_color_categoria(categoria) {
  return MAPA_COLORES_CATEGORIA[categoria] || MAPA_COLORES_CATEGORIA['General']
}

// ─── Emojis por categoria ─────────────────────────────────────────────────────
const MAPA_EMOJIS_CATEGORIA = {
  'Clasicos':   '🍦',
  'Tropicales': '🥭',
  'Premium':    '✨',
  'Especiales': '🍨',
  'Paletas':    '🍭',
  'Bebidas':    '🥤',
  'Importados': '📦',
  'General':    '🍧'
}

export function obtener_emoji_categoria(categoria) {
  return MAPA_EMOJIS_CATEGORIA[categoria] || '🍧'
}

// ─── Validaciones ─────────────────────────────────────────────────────────────
export function validar_precio(valor) {
  const num = parseFloat(valor)
  return !isNaN(num) && num > 0
}

export function validar_stock(valor) {
  const num = parseInt(valor)
  return !isNaN(num) && num >= 0
}

export function validar_nombre(valor) {
  return typeof valor === 'string' && valor.trim().length >= 2
}

// ─── Truncar texto ────────────────────────────────────────────────────────────
export function truncar(texto, max_caracteres = 30) {
  if (!texto) return ''
  if (texto.length <= max_caracteres) return texto
  return texto.slice(0, max_caracteres).trim() + '...'
}

// ─── Clasificar nivel de stock ────────────────────────────────────────────────
export function nivel_stock(cantidad) {
  if (cantidad === 0) return 'agotado'
  if (cantidad <= 3) return 'critico'
  if (cantidad <= 10) return 'bajo'
  return 'normal'
}

export function clase_badge_stock(cantidad) {
  const nivel = nivel_stock(cantidad)
  const clases = {
    agotado: 'bg-red-100 text-red-700',
    critico: 'bg-red-50 text-red-600',
    bajo:    'bg-amber-100 text-amber-700',
    normal:  'bg-emerald-50 text-emerald-600'
  }
  return clases[nivel]
}

// ─── Calcular total del carrito ───────────────────────────────────────────────
export function calcular_total_carrito(items) {
  return items.reduce((acc, item) => acc + (item.producto.precio * item.cantidad), 0)
}

// ─── Debounce simple ──────────────────────────────────────────────────────────
export function debounce(funcion, espera = 300) {
  let temporizador
  return function (...args) {
    clearTimeout(temporizador)
    temporizador = setTimeout(() => funcion.apply(this, args), espera)
  }
}
