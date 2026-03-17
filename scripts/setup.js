// Script de setup inicial del proyecto
// Archivo: scripts/setup.js
// Se ejecuta una vez para preparar el entorno de desarrollo

const fs = require('fs')
const path = require('path')

console.log('🍦 Heladeria POS — Setup inicial\n')

// Carpetas necesarias para desarrollo
const carpetas = [
  'data',
  'data/imagenes',
  'data/importacion',
  'public',
]

carpetas.forEach(carpeta => {
  const ruta = path.join(__dirname, '..', carpeta)
  if (!fs.existsSync(ruta)) {
    fs.mkdirSync(ruta, { recursive: true })
    console.log(`  ✓ Carpeta creada: ${carpeta}`)
  } else {
    console.log(`  · Ya existe: ${carpeta}`)
  }
})

// Crear archivo .env si no existe
const ruta_env = path.join(__dirname, '..', '.env')
if (!fs.existsSync(ruta_env)) {
  const contenido_env = `# Base de datos SQLite
DATABASE_URL="file:./data/heladeria.db"

# Entorno
NODE_ENV=development
`
  fs.writeFileSync(ruta_env, contenido_env)
  console.log('  ✓ Archivo .env creado')
} else {
  console.log('  · .env ya existe')
}

console.log('\n✅ Setup completado.')
console.log('\nPasos siguientes:')
console.log('  1. npm install')
console.log('  2. npm run prisma:generar')
console.log('  3. npm run dev\n')
