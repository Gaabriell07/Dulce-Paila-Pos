// Caso de uso: Importar productos desde archivo Excel
// Archivo: src/application/casos_uso/importar_productos.js
// Contiene la logica de negocio para importar productos masivamente

import * as XLSX from 'xlsx'
import { importar_productos_masivo } from '../../infrastructure/base_datos/servicio_bd.js'

// ─── Constantes de columnas esperadas ────────────────────────────────────────
const COLUMNAS_REQUERIDAS = ['nombre', 'precio']
const COLUMNAS_OPCIONALES = ['stock', 'categoria', 'imagen']

// ─── Funcion principal de importacion ────────────────────────────────────────
// Procesa un archivo Excel y retorna los productos importados
export async function importar_desde_excel(ruta_archivo) {
  try {
    // 1. Leer el archivo Excel
    const libro = XLSX.readFile(ruta_archivo)
    const nombre_hoja = libro.SheetNames[0]
    const hoja = libro.Sheets[nombre_hoja]

    // 2. Convertir a array de objetos (primera fila como encabezados)
    const filas = XLSX.utils.sheet_to_json(hoja, {
      raw: false,
      defval: ''
    })

    if (filas.length === 0) {
      throw new Error('El archivo Excel esta vacio o no tiene datos')
    }

    // 3. Normalizar nombres de columnas (minusculas sin espacios extra)
    const filas_normalizadas = filas.map(fila => {
      const fila_limpia = {}
      Object.keys(fila).forEach(clave => {
        const clave_normalizada = clave.toLowerCase().trim()
        fila_limpia[clave_normalizada] = fila[clave]
      })
      return fila_limpia
    })

    // 4. Validar que existan las columnas requeridas
    const columnas_disponibles = Object.keys(filas_normalizadas[0])
    const columnas_faltantes = COLUMNAS_REQUERIDAS.filter(
      col => !columnas_disponibles.includes(col)
    )

    if (columnas_faltantes.length > 0) {
      throw new Error(
        `El Excel no tiene las columnas requeridas: ${columnas_faltantes.join(', ')}`
      )
    }

    // 5. Mapear y validar cada fila
    const productos_validos = []
    const errores = []

    filas_normalizadas.forEach((fila, indice) => {
      const numero_fila = indice + 2 // +2 porque la fila 1 es el encabezado

      // Validar nombre
      if (!fila.nombre || fila.nombre.toString().trim() === '') {
        errores.push(`Fila ${numero_fila}: El nombre es requerido`)
        return
      }

      // Validar precio
      const precio = parseFloat(fila.precio)
      if (isNaN(precio) || precio <= 0) {
        errores.push(`Fila ${numero_fila}: El precio debe ser un numero positivo`)
        return
      }

      // Construir objeto del producto
      const producto = {
        nombre: fila.nombre.toString().trim(),
        precio: precio,
        stock: parseInt(fila.stock) || 0,
        categoria: fila.categoria?.toString().trim() || 'Importados',
        imagen_ruta: fila.imagen?.toString().trim() || null
      }

      productos_validos.push(producto)
    })

    if (productos_validos.length === 0) {
      throw new Error('No se encontraron productos validos para importar')
    }

    // 6. Guardar en la base de datos
    const productos_creados = importar_productos_masivo(productos_validos)

    return {
      exito: true,
      cantidad_importados: productos_creados.length,
      cantidad_errores: errores.length,
      errores,
      productos: productos_creados
    }
  } catch (error) {
    return {
      exito: false,
      error: error.message,
      cantidad_importados: 0,
      cantidad_errores: 0,
      errores: []
    }
  }
}

// ─── Generar template de Excel ────────────────────────────────────────────────
// Crea un archivo Excel de ejemplo con el formato correcto
export function generar_template_excel() {
  const datos_ejemplo = [
    { nombre: 'Helado de Chocolate', precio: 5.00, stock: 20, categoria: 'Clasicos', imagen: 'chocolate.webp' },
    { nombre: 'Helado de Vainilla', precio: 4.50, stock: 15, categoria: 'Clasicos', imagen: 'vainilla.webp' },
    { nombre: 'Helado de Fresa', precio: 4.50, stock: 10, categoria: 'Clasicos', imagen: 'fresa.webp' }
  ]

  const hoja = XLSX.utils.json_to_sheet(datos_ejemplo)
  const libro = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(libro, hoja, 'Productos')

  return libro
}
