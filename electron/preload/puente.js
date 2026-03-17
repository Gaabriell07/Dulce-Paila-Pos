// Puente seguro IPC - electron/preload/puente.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  obtener_ruta_datos: () => ipcRenderer.invoke('app:ruta_datos'),
  obtener_version: () => ipcRenderer.invoke('app:version'),
  seleccionar_excel: () => ipcRenderer.invoke('dialogo:excel'),
  seleccionar_carpeta_imagenes: () => ipcRenderer.invoke('dialogo:carpeta_imagenes'),
  imprimir_recibo: (html) => ipcRenderer.invoke('imprimir:recibo', html),
  leer_imagen_base64: (ruta) => ipcRenderer.invoke('archivo:leer_base64', ruta),
  existe_archivo: (ruta) => ipcRenderer.invoke('archivo:existe', ruta),
  copiar_imagen: (ruta_origen, nombre_destino) => ipcRenderer.invoke('archivo:copiar_imagen', { ruta_origen, nombre_destino }),
  procesar_imagen: (ruta_origen, nombre_archivo) => ipcRenderer.invoke('imagen:procesar', { ruta_origen, nombre_archivo }),
  procesar_carpeta_imagenes: (ruta_carpeta) => ipcRenderer.invoke('imagen:procesar_carpeta', ruta_carpeta),
  obtener_ruta_imagenes: () => ipcRenderer.invoke('imagen:ruta_base'),
  bd_obtener_productos: () => ipcRenderer.invoke('bd:obtener_productos'),
  bd_crear_producto: (datos) => ipcRenderer.invoke('bd:crear_producto', datos),
  bd_actualizar_producto: (id, datos) => ipcRenderer.invoke('bd:actualizar_producto', { id, datos }),
  bd_eliminar_producto: (id) => ipcRenderer.invoke('bd:eliminar_producto', id),
  bd_importar_productos: (lista) => ipcRenderer.invoke('bd:importar_productos', lista),
  bd_registrar_venta: (venta, detalle) => ipcRenderer.invoke('bd:registrar_venta', { venta, detalle }),
  bd_obtener_ventas: () => ipcRenderer.invoke('bd:obtener_ventas'),
  bd_estadisticas_hoy: () => ipcRenderer.invoke('bd:estadisticas_hoy'),
})
