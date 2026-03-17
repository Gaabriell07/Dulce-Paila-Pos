// Proceso principal de Electron
// Archivo: electron/main/principal.js

const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron')
const path = require('path')
const fs = require('fs')

const es_desarrollo = process.env.NODE_ENV === 'development' || !app.isPackaged

const ruta_datos = es_desarrollo
  ? path.join(__dirname, '../../data')
  : path.join(app.getPath('userData'), 'data')

const { inicializar_bd, registrar_handlers_bd } = require('./base_datos')
const { registrar_handlers_imagenes } = require('./procesador_imagenes')

function crear_carpetas() {
  const carpetas = [
    ruta_datos,
    path.join(ruta_datos, 'imagenes'),
    path.join(ruta_datos, 'importacion'),
    path.join(ruta_datos, 'recibos')
  ]
  carpetas.forEach(c => { if (!fs.existsSync(c)) fs.mkdirSync(c, { recursive: true }) })
}

let ventana_principal = null

function crear_ventana() {
  ventana_principal = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1200, minHeight: 720,
    backgroundColor: '#F8FAFC', show: false,
    title: 'Heladeria POS',
    webPreferences: {
      nodeIntegration: false, contextIsolation: true, sandbox: false,
      preload: path.join(__dirname, '../preload/puente.js')
    }
  })

  if (es_desarrollo) {
    ventana_principal.loadURL('http://localhost:5173')
    ventana_principal.webContents.openDevTools({ mode: 'detach' })
  } else {
    ventana_principal.loadFile(path.join(__dirname, '../../dist/index.html'))
  }

  ventana_principal.once('ready-to-show', () => {
    ventana_principal.show()
    if (!es_desarrollo) ventana_principal.maximize()
  })

  ventana_principal.on('closed', () => { ventana_principal = null })
}

function registrar_handlers_generales() {
  ipcMain.handle('app:ruta_datos', () => ruta_datos)
  ipcMain.handle('app:version', () => app.getVersion())

  ipcMain.handle('dialogo:excel', async () => {
    if (!ventana_principal) return null
    const res = await dialog.showOpenDialog(ventana_principal, {
      title: 'Seleccionar archivo Excel',
      filters: [{ name: 'Excel', extensions: ['xlsx', 'xls'] }],
      properties: ['openFile']
    })
    return res.canceled ? null : res.filePaths[0]
  })

  ipcMain.handle('dialogo:carpeta_imagenes', async () => {
    if (!ventana_principal) return null
    const res = await dialog.showOpenDialog(ventana_principal, {
      title: 'Seleccionar carpeta de imagenes',
      properties: ['openDirectory']
    })
    return res.canceled ? null : res.filePaths[0]
  })

  // ── Imprimir recibo ────────────────────────────────────────────────────────
  // Guarda el recibo como archivo HTML temporal y lo abre en el navegador
  // predeterminado del sistema (Edge, Chrome, Firefox, etc.)
  // El cliente lo ve en el navegador y puede imprimir con Ctrl+P
  ipcMain.handle('imprimir:recibo', async (event, html_recibo) => {
    try {
      const carpeta_recibos = path.join(ruta_datos, 'recibos')
      if (!fs.existsSync(carpeta_recibos)) {
        fs.mkdirSync(carpeta_recibos, { recursive: true })
      }

      // Nombre unico para cada recibo
      const nombre_archivo = `recibo_${Date.now()}.html`
      const ruta_recibo = path.join(carpeta_recibos, nombre_archivo)

      // Guardar el HTML del recibo en disco
      fs.writeFileSync(ruta_recibo, html_recibo, 'utf8')

      // Abrir en el navegador predeterminado del sistema operativo
      // Funciona con Edge, Chrome, Firefox, cualquier navegador instalado
      await shell.openExternal('file://' + ruta_recibo)

      // Limpiar recibos viejos (mas de 1 hora) para no acumular archivos
      try {
        const archivos = fs.readdirSync(carpeta_recibos)
        const hace_una_hora = Date.now() - 60 * 60 * 1000
        archivos.forEach(archivo => {
          const ruta_archivo = path.join(carpeta_recibos, archivo)
          const stats = fs.statSync(ruta_archivo)
          if (stats.mtimeMs < hace_una_hora) {
            fs.unlinkSync(ruta_archivo)
          }
        })
      } catch (e) {
        // La limpieza no es critica, ignorar errores
      }

      return { exito: true }
    } catch (error) {
      console.error('Error al abrir recibo en navegador:', error)
      return { exito: false, error: error.message }
    }
  })

  ipcMain.handle('archivo:leer_base64', async (event, ruta) => {
    try {
      if (!fs.existsSync(ruta)) return null
      const datos = fs.readFileSync(ruta)
      const ext = path.extname(ruta).toLowerCase().slice(1)
      const mime = ext === 'jpg' ? 'jpeg' : ext
      return `data:image/${mime};base64,${datos.toString('base64')}`
    } catch { return null }
  })

  ipcMain.handle('archivo:existe', async (event, ruta) => fs.existsSync(ruta))

  ipcMain.handle('archivo:copiar_imagen', async (event, { ruta_origen, nombre_destino }) => {
    try {
      const ruta_destino = path.join(ruta_datos, 'imagenes', nombre_destino)
      fs.copyFileSync(ruta_origen, ruta_destino)
      return { exito: true, ruta: ruta_destino }
    } catch (error) {
      return { exito: false, error: error.message }
    }
  })
}

app.whenReady().then(() => {
  crear_carpetas()
  inicializar_bd(ruta_datos)
  registrar_handlers_generales()
  registrar_handlers_bd(ipcMain)
  registrar_handlers_imagenes(ipcMain, ruta_datos)
  crear_ventana()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
