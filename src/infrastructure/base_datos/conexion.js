// Configuracion de la base de datos SQLite
// Archivo: src/infrastructure/base_datos/conexion.js
// Maneja la conexion y la inicializacion del esquema de la BD

// En un entorno Electron, usamos mejor-sqlite3 directamente (sincrono)
// Este modulo se ejecuta en el proceso principal de Electron via IPC

// ─── Esquema SQL de la base de datos ─────────────────────────────────────────
// Define las tablas del sistema POS

export const ESQUEMA_SQL = `
  -- Tabla de productos
  CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    precio REAL NOT NULL,
    stock INTEGER DEFAULT 0,
    imagen_ruta TEXT,
    categoria TEXT DEFAULT 'General',
    activo INTEGER DEFAULT 1,
    creado_en TEXT DEFAULT (datetime('now')),
    actualizado_en TEXT DEFAULT (datetime('now'))
  );

  -- Tabla de ventas
  CREATE TABLE IF NOT EXISTS ventas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    total REAL NOT NULL,
    fecha TEXT DEFAULT (datetime('now')),
    estado TEXT DEFAULT 'completada',
    cajero TEXT
  );

  -- Tabla de detalle de cada venta
  CREATE TABLE IF NOT EXISTS detalle_venta (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venta_id INTEGER NOT NULL,
    producto_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario REAL NOT NULL,
    subtotal REAL NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES ventas(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
  );
`

// ─── Clase de conexion a la base de datos ────────────────────────────────────
// Patron Singleton para mantener una sola conexion activa
let instancia_bd = null

export function obtener_conexion(ruta_bd) {
  if (instancia_bd) return instancia_bd

  try {
    // En produccion con Electron, se usa require dinamico
    const Database = require('better-sqlite3')
    instancia_bd = new Database(ruta_bd)
    instancia_bd.pragma('journal_mode = WAL') // Mejor rendimiento
    instancia_bd.pragma('foreign_keys = ON')   // Activar claves foraneas

    // Ejecutar el esquema para crear tablas si no existen
    instancia_bd.exec(ESQUEMA_SQL)

    console.log('Base de datos conectada correctamente en:', ruta_bd)
    return instancia_bd
  } catch (error) {
    console.error('Error al conectar la base de datos:', error)
    throw error
  }
}

export function cerrar_conexion() {
  if (instancia_bd) {
    instancia_bd.close()
    instancia_bd = null
    console.log('Conexion a la base de datos cerrada')
  }
}
