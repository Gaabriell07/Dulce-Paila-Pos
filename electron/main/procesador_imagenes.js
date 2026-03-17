// Modulo de procesamiento de imagenes con Sharp
// Archivo: electron/main/procesador_imagenes.js
// Optimiza y convierte imagenes a WebP 300x300 para el sistema POS

const path = require('path')
const fs = require('fs')

// Configuracion de optimizacion
const CONFIG_IMAGEN = {
  ancho: 300,
  alto: 300,
  formato: 'webp',
  calidad: 85
}

// ─── Procesar y guardar una imagen ───────────────────────────────────────────
async function procesar_imagen(ruta_origen, carpeta_destino, nombre_archivo) {
  try {
    const sharp = require('sharp')

    // Asegurar que la carpeta de destino existe
    if (!fs.existsSync(carpeta_destino)) {
      fs.mkdirSync(carpeta_destino, { recursive: true })
    }

    // Generar nombre del archivo destino
    const nombre_sin_extension = path.basename(nombre_archivo, path.extname(nombre_archivo))
    const nombre_destino = `${nombre_sin_extension}.webp`
    const ruta_destino = path.join(carpeta_destino, nombre_destino)

    // Procesar la imagen con Sharp
    await sharp(ruta_origen)
      .resize(CONFIG_IMAGEN.ancho, CONFIG_IMAGEN.alto, {
        fit: 'cover',      // Recortar para llenar el cuadro
        position: 'center' // Centrar el recorte
      })
      .webp({ quality: CONFIG_IMAGEN.calidad })
      .toFile(ruta_destino)

    console.log(`[Imagen] Procesada: ${nombre_destino}`)
    return { exito: true, ruta: ruta_destino, nombre: nombre_destino }
  } catch (error) {
    console.error(`[Imagen] Error procesando ${nombre_archivo}:`, error.message)
    return { exito: false, error: error.message }
  }
}

// ─── Copiar imagenes desde carpeta de importacion ────────────────────────────
// Toma una carpeta de imagenes y las optimiza todas a la carpeta interna
async function copiar_imagenes_desde_carpeta(carpeta_origen, carpeta_destino) {
  const extensiones_validas = ['.jpg', '.jpeg', '.png', '.webp', '.bmp', '.gif', '.tiff']
  const resultados = []

  try {
    const archivos = fs.readdirSync(carpeta_origen)

    for (const archivo of archivos) {
      const extension = path.extname(archivo).toLowerCase()
      if (!extensiones_validas.includes(extension)) continue

      const ruta_origen = path.join(carpeta_origen, archivo)
      const resultado = await procesar_imagen(ruta_origen, carpeta_destino, archivo)
      resultados.push({ archivo, ...resultado })
    }

    console.log(`[Imagen] ${resultados.filter(r => r.exito).length} imagenes procesadas`)
    return resultados
  } catch (error) {
    console.error('[Imagen] Error copiando carpeta:', error.message)
    return []
  }
}

// ─── Verificar si Sharp esta disponible ──────────────────────────────────────
function verificar_sharp() {
  try {
    require('sharp')
    return true
  } catch {
    console.warn('[Imagen] Sharp no esta disponible. Las imagenes no seran optimizadas.')
    return false
  }
}

// ─── Registrar handlers IPC para procesamiento de imagenes ───────────────────
function registrar_handlers_imagenes(ipcMain, ruta_datos) {
  const carpeta_imagenes = path.join(ruta_datos, 'imagenes')

  // Procesar una imagen individual
  ipcMain.handle('imagen:procesar', async (event, { ruta_origen, nombre_archivo }) => {
    if (!verificar_sharp()) {
      // Sin Sharp: simplemente copiar el archivo
      const ruta_destino = path.join(carpeta_imagenes, nombre_archivo)
      fs.copyFileSync(ruta_origen, ruta_destino)
      return { exito: true, ruta: ruta_destino }
    }
    return procesar_imagen(ruta_origen, carpeta_imagenes, nombre_archivo)
  })

  // Procesar carpeta completa de imagenes
  ipcMain.handle('imagen:procesar_carpeta', async (event, ruta_carpeta_origen) => {
    return copiar_imagenes_desde_carpeta(ruta_carpeta_origen, carpeta_imagenes)
  })

  // Obtener la ruta base de imagenes
  ipcMain.handle('imagen:ruta_base', () => carpeta_imagenes)
}

module.exports = { procesar_imagen, copiar_imagenes_desde_carpeta, registrar_handlers_imagenes }
