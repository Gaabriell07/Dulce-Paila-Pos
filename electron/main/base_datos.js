// Script de inicializacion de la base de datos para Electron
// Archivo: electron/main/base_datos.js
// Maneja la BD SQLite en el proceso principal usando better-sqlite3

const path = require('path')
const fs = require('fs')

let bd = null

// ─── Esquema de la base de datos ──────────────────────────────────────────────
const ESQUEMA = `
  CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    precio REAL NOT NULL,
    stock INTEGER DEFAULT 0,
    imagen_ruta TEXT,
    categoria TEXT DEFAULT 'General',
    activo INTEGER DEFAULT 1,
    creado_en TEXT DEFAULT (datetime('now', 'localtime')),
    actualizado_en TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS ventas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    total REAL NOT NULL,
    fecha TEXT DEFAULT (datetime('now', 'localtime')),
    estado TEXT DEFAULT 'completada',
    cajero TEXT
  );

  CREATE TABLE IF NOT EXISTS detalle_venta (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venta_id INTEGER NOT NULL,
    producto_id INTEGER NOT NULL,
    producto_nombre TEXT NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario REAL NOT NULL,
    subtotal REAL NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES ventas(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
  );
`

// ─── Inicializar conexion a la BD ─────────────────────────────────────────────
function inicializar_bd(ruta_datos) {
  try {
    const Database = require('better-sqlite3')
    const ruta_bd = path.join(ruta_datos, 'heladeria.db')

    bd = new Database(ruta_bd)
    bd.pragma('journal_mode = WAL')
    bd.pragma('foreign_keys = ON')
    bd.exec(ESQUEMA)

    console.log('[BD] Base de datos inicializada:', ruta_bd)
    return true
  } catch (error) {
    console.error('[BD] Error al inicializar:', error.message)
    return false
  }
}

// ─── Obtener instancia de la BD ───────────────────────────────────────────────
function obtener_bd() {
  if (!bd) throw new Error('La base de datos no esta inicializada')
  return bd
}

// ─── Registrar handlers IPC para operaciones de BD ───────────────────────────
function registrar_handlers_bd(ipcMain) {
  const { ipcMain: ipc } = require('electron')

  // ── Productos ────────────────────────────────────────────────────────────

  ipcMain.handle('bd:obtener_productos', () => {
    const base = obtener_bd()
    return base.prepare('SELECT * FROM productos WHERE activo = 1 ORDER BY nombre').all()
  })

  ipcMain.handle('bd:crear_producto', (event, datos) => {
    const base = obtener_bd()
    const stmt = base.prepare(`
      INSERT INTO productos (nombre, precio, stock, imagen_ruta, categoria)
      VALUES (@nombre, @precio, @stock, @imagen_ruta, @categoria)
    `)
    const resultado = stmt.run(datos)
    return base.prepare('SELECT * FROM productos WHERE id = ?').get(resultado.lastInsertRowid)
  })

  ipcMain.handle('bd:actualizar_producto', (event, { id, datos }) => {
    const base = obtener_bd()
    base.prepare(`
      UPDATE productos
      SET nombre = @nombre, precio = @precio, stock = @stock,
          imagen_ruta = @imagen_ruta, categoria = @categoria,
          actualizado_en = datetime('now', 'localtime')
      WHERE id = @id
    `).run({ ...datos, id })
    return base.prepare('SELECT * FROM productos WHERE id = ?').get(id)
  })

  ipcMain.handle('bd:eliminar_producto', (event, id) => {
    const base = obtener_bd()
    base.prepare("UPDATE productos SET activo = 0 WHERE id = ?").run(id)
    return true
  })

  ipcMain.handle('bd:importar_productos', (event, lista) => {
    const base = obtener_bd()
    const stmt = base.prepare(`
      INSERT INTO productos (nombre, precio, stock, imagen_ruta, categoria)
      VALUES (@nombre, @precio, @stock, @imagen_ruta, @categoria)
    `)

    const insertar_muchos = base.transaction((productos) => {
      const creados = []
      for (const p of productos) {
        const res = stmt.run(p)
        creados.push({ id: res.lastInsertRowid, ...p })
      }
      return creados
    })

    return insertar_muchos(lista)
  })

  // ── Ventas ───────────────────────────────────────────────────────────────

  ipcMain.handle('bd:registrar_venta', (event, { venta, detalle }) => {
    const base = obtener_bd()

    const transaccion = base.transaction(() => {
      // Crear la venta
      const stmt_venta = base.prepare(`
        INSERT INTO ventas (total, cajero) VALUES (@total, @cajero)
      `)
      const res_venta = stmt_venta.run(venta)
      const venta_id = res_venta.lastInsertRowid

      // Insertar detalle
      const stmt_detalle = base.prepare(`
        INSERT INTO detalle_venta (venta_id, producto_id, producto_nombre, cantidad, precio_unitario, subtotal)
        VALUES (@venta_id, @producto_id, @producto_nombre, @cantidad, @precio_unitario, @subtotal)
      `)

      for (const item of detalle) {
        stmt_detalle.run({ ...item, venta_id })

        // Reducir stock
        base.prepare(`
          UPDATE productos SET stock = stock - @cantidad WHERE id = @id
        `).run({ cantidad: item.cantidad, id: item.producto_id })
      }

      return base.prepare(`
        SELECT v.*, GROUP_CONCAT(d.id) as detalle_ids
        FROM ventas v
        LEFT JOIN detalle_venta d ON d.venta_id = v.id
        WHERE v.id = ?
        GROUP BY v.id
      `).get(venta_id)
    })

    return transaccion()
  })

  ipcMain.handle('bd:obtener_ventas', () => {
    const base = obtener_bd()
    const ventas = base.prepare(`
      SELECT * FROM ventas ORDER BY fecha DESC LIMIT 100
    `).all()

    return ventas.map(venta => ({
      ...venta,
      detalle_ventas: base.prepare(`
        SELECT * FROM detalle_venta WHERE venta_id = ?
      `).all(venta.id)
    }))
  })

  ipcMain.handle('bd:estadisticas_hoy', () => {
    const base = obtener_bd()
    const resultado = base.prepare(`
      SELECT
        COUNT(*) as cantidad_ventas,
        COALESCE(SUM(total), 0) as total_hoy,
        COALESCE(AVG(total), 0) as promedio
      FROM ventas
      WHERE date(fecha) = date('now', 'localtime')
    `).get()
    return resultado
  })
}

module.exports = { inicializar_bd, obtener_bd, registrar_handlers_bd }
