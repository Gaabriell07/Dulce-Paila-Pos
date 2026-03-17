// PaginaVentas — usa HeroUI Card, Table, Accordion, Chip, Divider
// Archivo: src/presentation/paginas/PaginaVentas.jsx

import { useState, useEffect } from 'react'
import {
  Card, CardBody, CardHeader,
  Table, TableHeader, TableColumn, TableBody, TableRow, TableCell,
  Accordion, AccordionItem,
  Chip, Divider, Spinner
} from '@heroui/react'
import { TrendingUp, ShoppingBag, DollarSign, BarChart2, ChevronDown } from 'lucide-react'
import { obtener_ventas, obtener_estadisticas_hoy } from '../../infrastructure/base_datos/servicio_bd.js'

export default function PaginaVentas() {
  const [ventas, set_ventas] = useState([])
  const [estadisticas, set_estadisticas] = useState({ total_hoy: 0, cantidad_ventas: 0, promedio: 0 })
  const [cargando, set_cargando] = useState(true)

  useEffect(() => {
    set_cargando(true)
    set_ventas(obtener_ventas())
    set_estadisticas(obtener_estadisticas_hoy())
    set_cargando(false)
  }, [])

  function formatear_fecha_hora(iso) {
    const d = new Date(iso)
    const hoy = new Date().toDateString() === d.toDateString()
    if (hoy) return `Hoy ${d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`
    return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
  }

  const METRICAS = [
    { icono: <DollarSign size={20} />, color: 'success', titulo: 'Total Hoy', valor: `S/ ${estadisticas.total_hoy.toFixed(2)}`, sub: 'Ingresos del dia' },
    { icono: <ShoppingBag size={20} />, color: 'primary', titulo: 'Ventas Hoy', valor: estadisticas.cantidad_ventas, sub: 'Transacciones' },
    { icono: <TrendingUp size={20} />, color: 'secondary', titulo: 'Ticket Promedio', valor: `S/ ${estadisticas.promedio.toFixed(2)}`, sub: 'Por venta' },
    { icono: <BarChart2 size={20} />, color: 'warning', titulo: 'Total Ventas', valor: ventas.length, sub: 'Historico completo' },
  ]

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-default-50 space-y-5">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-xl font-bold text-foreground">Historial de Ventas</h1>
        <p className="text-sm text-default-400 mt-0.5">Registro completo de transacciones</p>
      </div>

      {/* ── Tarjetas de metricas con HeroUI Card ────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {METRICAS.map(({ icono, color, titulo, valor, sub }) => (
          <Card key={titulo} shadow="sm" radius="lg">
            <CardBody className="p-4">
              <div className={`w-10 h-10 rounded-xl bg-${color}-50 flex items-center justify-center mb-3`}>
                <span className={`text-${color}`}>{icono}</span>
              </div>
              <p className="text-2xl font-bold text-foreground">{valor}</p>
              <p className="text-sm font-semibold text-foreground mt-0.5">{titulo}</p>
              <p className="text-xs text-default-400 mt-0.5">{sub}</p>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* ── Lista de ventas con Accordion de HeroUI ─────────────────────── */}
      <Card shadow="sm" radius="lg">
        <CardHeader className="px-5 py-4 border-b border-divider">
          <h2 className="font-bold text-foreground">Registro de Ventas</h2>
        </CardHeader>
        <CardBody className="p-0">
          {cargando ? (
            <div className="flex justify-center py-10"><Spinner color="primary" /></div>
          ) : ventas.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-default-400">
              <ShoppingBag size={40} className="mb-3 text-default-200" />
              <p className="font-semibold text-default-500">Sin ventas registradas</p>
              <p className="text-sm mt-1">Las ventas aparecen aqui cuando se registran desde el POS</p>
            </div>
          ) : (
            <Accordion
              showDivider
              motionProps={{ variants: { enter: { y: 0, opacity: 1 }, exit: { y: -10, opacity: 0 } } }}
              className="px-0"
              itemClasses={{
                base: 'px-0',
                title: 'font-medium',
                trigger: 'px-5 py-3 hover:bg-default-50 data-[hover=true]:bg-default-50',
                content: 'pb-3 pt-0 px-5',
              }}
            >
              {ventas.map(venta => (
                <AccordionItem
                  key={venta.id}
                  aria-label={`Venta #${venta.id}`}
                  title={
                    <div className="flex items-center gap-3 w-full">
                      <div className="w-9 h-9 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                        <ShoppingBag size={16} className="text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-foreground">
                          #{String(venta.id).padStart(6, '0')}
                        </p>
                        <p className="text-xs text-default-400">{formatear_fecha_hora(venta.fecha)}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 mr-2">
                        <Chip size="sm" variant="flat" color="success" className="text-xs">
                          {venta.estado}
                        </Chip>
                        <span className="text-lg font-bold text-foreground">
                          S/ {venta.total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  }
                >
                  {/* Detalle de la venta */}
                  {venta.detalle_ventas?.length > 0 && (
                    <Table
                      aria-label={`Detalle venta ${venta.id}`}
                      shadow="none"
                      radius="lg"
                      classNames={{
                        wrapper: 'bg-default-50 border border-divider shadow-none',
                        th: 'bg-default-100 text-default-500 text-xs',
                        td: 'py-2 text-sm',
                      }}
                    >
                      <TableHeader>
                        <TableColumn>Producto</TableColumn>
                        <TableColumn align="center">Cant.</TableColumn>
                        <TableColumn align="end">Precio</TableColumn>
                        <TableColumn align="end">Subtotal</TableColumn>
                      </TableHeader>
                      <TableBody items={venta.detalle_ventas}>
                        {detalle => (
                          <TableRow key={detalle.id}>
                            <TableCell className="font-medium text-foreground">{detalle.producto_nombre}</TableCell>
                            <TableCell>
                              <Chip size="sm" variant="flat" className="text-xs font-bold">{detalle.cantidad}</Chip>
                            </TableCell>
                            <TableCell className="text-default-500 text-right">S/ {detalle.precio_unitario.toFixed(2)}</TableCell>
                            <TableCell className="font-bold text-foreground text-right">S/ {detalle.subtotal.toFixed(2)}</TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  )}
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
