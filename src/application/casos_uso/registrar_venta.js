// Caso de uso: Registrar venta y generar recibo
// Archivo: src/application/casos_uso/registrar_venta.js
// Contiene la logica para finalizar una venta y generar el recibo imprimible

import { registrar_venta } from '../../infrastructure/base_datos/servicio_bd.js'

// ─── Nombre de la heladeria (configurable) ────────────────────────────────────
const NOMBRE_HELADERIA = 'Heladeria El Glaciar'
const DIRECCION = 'Av. Principal 123, Lima'
const TELEFONO = '01-234-5678'

// ─── Registrar venta en el sistema ───────────────────────────────────────────
export function ejecutar_registrar_venta(items_carrito) {
  if (!items_carrito || items_carrito.length === 0) {
    throw new Error('El carrito esta vacio')
  }

  // Validar que haya stock suficiente para cada item
  items_carrito.forEach(item => {
    if (item.cantidad > item.producto.stock) {
      throw new Error(
        `Stock insuficiente para "${item.producto.nombre}". Disponible: ${item.producto.stock}`
      )
    }
  })

  // Ejecutar el registro
  const resultado = registrar_venta(items_carrito)
  return resultado
}

// ─── Generar HTML del recibo ──────────────────────────────────────────────────
// Retorna un string HTML listo para imprimir
export function generar_html_recibo(venta, detalle) {
  const fecha = new Date(venta.fecha)
  const fecha_formateada = fecha.toLocaleDateString('es-PE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
  const hora_formateada = fecha.toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit'
  })

  const filas_detalle = detalle.map(item => `
    <tr>
      <td class="col-producto">${item.producto_nombre}</td>
      <td class="col-cantidad">${item.cantidad}</td>
      <td class="col-precio">S/ ${item.precio_unitario.toFixed(2)}</td>
      <td class="col-subtotal">S/ ${item.subtotal.toFixed(2)}</td>
    </tr>
  `).join('')

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Recibo #${venta.id}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: 'Courier New', monospace;
      font-size: 12px;
      width: 80mm;
      margin: 0 auto;
      padding: 10px;
      color: #000;
    }

    .encabezado {
      text-align: center;
      margin-bottom: 15px;
      border-bottom: 2px dashed #000;
      padding-bottom: 10px;
    }

    .nombre_heladeria {
      font-size: 18px;
      font-weight: bold;
      letter-spacing: 1px;
    }

    .info_tienda {
      font-size: 11px;
      margin-top: 4px;
      line-height: 1.5;
    }

    .info_venta {
      margin: 10px 0;
      font-size: 11px;
      border-bottom: 1px dashed #000;
      padding-bottom: 8px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0;
    }

    thead th {
      font-weight: bold;
      border-bottom: 1px solid #000;
      padding: 4px 2px;
      font-size: 11px;
    }

    tbody td {
      padding: 4px 2px;
      font-size: 11px;
    }

    .col-producto { width: 45%; }
    .col-cantidad { width: 10%; text-align: center; }
    .col-precio { width: 22%; text-align: right; }
    .col-subtotal { width: 23%; text-align: right; }

    .separador {
      border: none;
      border-top: 1px dashed #000;
      margin: 8px 0;
    }

    .total_seccion {
      margin-top: 10px;
      border-top: 2px solid #000;
      padding-top: 8px;
    }

    .fila_total {
      display: flex;
      justify-content: space-between;
      font-size: 16px;
      font-weight: bold;
      margin-top: 5px;
    }

    .mensaje_final {
      text-align: center;
      margin-top: 15px;
      border-top: 2px dashed #000;
      padding-top: 10px;
      font-size: 12px;
      line-height: 1.8;
    }

    .gracias {
      font-size: 14px;
      font-weight: bold;
    }

    @media print {
      body { width: 80mm; }
    }
  </style>
</head>
<body>

  <div class="encabezado">
    <div class="nombre_heladeria">${NOMBRE_HELADERIA}</div>
    <div class="info_tienda">
      ${DIRECCION}<br>
      Tel: ${TELEFONO}
    </div>
  </div>

  <div class="info_venta">
    <div>Recibo N°: <strong>#${String(venta.id).padStart(6, '0')}</strong></div>
    <div>Fecha: ${fecha_formateada}</div>
    <div>Hora: ${hora_formateada}</div>
  </div>

  <table>
    <thead>
      <tr>
        <th class="col-producto">Producto</th>
        <th class="col-cantidad">Cant</th>
        <th class="col-precio">Precio</th>
        <th class="col-subtotal">Total</th>
      </tr>
    </thead>
    <tbody>
      ${filas_detalle}
    </tbody>
  </table>

  <hr class="separador">

  <div class="total_seccion">
    <div class="fila_total">
      <span>TOTAL:</span>
      <span>S/ ${venta.total.toFixed(2)}</span>
    </div>
  </div>

  <div class="mensaje_final">
    <div class="gracias">¡Gracias por su compra!</div>
    <div>Vuelva pronto</div>
    <div style="margin-top: 8px; font-size: 10px;">
      Conserve su recibo
    </div>
  </div>

</body>
</html>
  `
}
