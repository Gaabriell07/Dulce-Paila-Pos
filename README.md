# Heladeria POS — Sistema de Punto de Venta

Sistema POS para heladerias: **Electron + React + HeroUI + SQLite**. 100% offline.

---

## Stack

| Capa | Tecnologia |
|------|-----------|
| Desktop | Electron 29 |
| Frontend | React 18 + Vite 5 |
| **UI Components** | **HeroUI v2** |
| Estilos | Tailwind CSS 3 + HeroUI Plugin |
| Iconos | Lucide React |
| Animaciones | Framer Motion |
| Base de datos | SQLite + better-sqlite3 |
| ORM | Prisma 5 |
| Excel | SheetJS (xlsx) |
| Imagenes | Sharp |
| Fuente | Plus Jakarta Sans |

---

## Componentes HeroUI implementados

| Componente | Archivo |
|-----------|---------|
| `HeroUIProvider` | `src/main.jsx` |
| `Chip`, `Divider`, `Tooltip` | `LayoutPrincipal.jsx` |
| `Button`, `Badge`, `ScrollShadow`, `Divider` | `PanelCarrito.jsx` |
| `Card`, `Button`, `Chip`, `Badge` | `TarjetaProducto.jsx` |
| `Modal`, `Progress`, `Button`, `Chip`, `Spinner` | `ModalImportarExcel.jsx` |
| `Modal`, `Button`, `Spinner`, `Chip`, `Divider` | `ModalConfirmarVenta.jsx` |
| `Input`, `Chip`, `ScrollShadow`, `Spinner` | `PaginaPOS.jsx` |
| `Table`, `Modal`, `Input`, `Select`, `Tooltip`, `useDisclosure` | `PaginaProductos.jsx` |
| `Card`, `Table`, `Accordion`, `Chip`, `Divider` | `PaginaVentas.jsx` |
| `Card`, `Button`, `Chip`, `Divider` | `PaginaDashboard.jsx` |
| `Card`, `Input`, `Textarea`, `Switch`, `Button` | `PaginaConfiguracion.jsx` |

---

## Instalacion

```bash
# 1. Instalar dependencias
npm install

# 2. Setup inicial (carpetas + .env)
npm run setup

# 3. Generar cliente Prisma
npm run prisma:generar

# 4. Modo desarrollo
npm run dev

# 5. Build produccion
npm run build
```

---

## Configuracion HeroUI en tailwind.config.js

```js
const { heroui } = require("@heroui/react");

module.exports = {
  content: [
    "./src/**/*.{js,jsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}"  // obligatorio
  ],
  darkMode: "class",
  plugins: [
    heroui({
      themes: {
        light: {
          colors: {
            primary: { DEFAULT: "#10b981", foreground: "#ffffff" }
          }
        }
      }
    })
  ]
}
```

---

## Importar Excel

Columnas requeridas: `nombre`, `precio`
Columnas opcionales: `stock`, `categoria`, `imagen`

Descarga la plantilla desde: **Productos → Importar Excel → Descargar plantilla**

---

## Arquitectura Clean

```
Presentation  →  HeroUI + React
Application   →  Casos de uso puros
Infrastructure→  SQLite / localStorage
Domain        →  Entidades sin dependencias
```
