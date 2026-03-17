// PaginaDashboard — usa HeroUI Card, CardBody, CardHeader, Chip, Button, Divider
// Archivo: src/presentation/paginas/PaginaDashboard.jsx

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardBody, CardHeader, Button, Chip, Divider } from '@heroui/react'
import { TrendingUp, ShoppingBag, Package, AlertTriangle, ArrowRight, DollarSign, BarChart2 } from 'lucide-react'
import { obtener_productos, obtener_ventas, obtener_estadisticas_hoy } from '../../infrastructure/base_datos/servicio_bd.js'

export default function PaginaDashboard() {
  const navegar = useNavigate()
  const [estadisticas, set_estadisticas] = useState({ total_hoy: 0, cantidad_ventas: 0, promedio: 0 })
  const [productos_stock_bajo, set_productos_stock_bajo] = useState([])
  const [ultimas_ventas, set_ultimas_ventas] = useState([])
  const [total_productos, set_total_productos] = useState(0)

  useEffect(() => {
    const stats = obtener_estadisticas_hoy()
    const productos = obtener_productos()
    const ventas = obtener_ventas()
    set_estadisticas(stats)
    set_total_productos(productos.length)
    set_productos_stock_bajo(productos.filter(p => p.stock <= 5).sort((a, b) => a.stock - b.stock).slice(0, 6))
    set_ultimas_ventas(ventas.slice(0, 5))
  }, [])

  function formatear_fecha(iso) {
    const d = new Date(iso)
    const hoy = new Date().toDateString() === d.toDateString()
    if (hoy) return `Hoy ${d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`
    return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })
  }

  const METRICAS = [
    { icono: <DollarSign size={22} />, color: 'success', titulo: 'Ventas Hoy', valor: `S/ ${estadisticas.total_hoy.toFixed(2)}`, sub: `${estadisticas.cantidad_ventas} transacciones` },
    { icono: <BarChart2 size={22} />,  color: 'primary', titulo: 'Ticket Promedio', valor: `S/ ${estadisticas.promedio.toFixed(2)}`, sub: 'Por venta' },
    { icono: <Package size={22} />,    color: 'secondary', titulo: 'Productos', valor: total_productos, sub: 'En inventario' },
    { icono: <AlertTriangle size={22} />, color: 'warning', titulo: 'Stock Bajo', valor: productos_stock_bajo.length, sub: 'Necesitan reposicion', alerta: productos_stock_bajo.length > 0 },
  ]

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-default-50 space-y-5">

      {/* ── Saludo ────────────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-xl font-bold text-foreground">
          Buen dia 👋
        </h1>
        <p className="text-sm text-default-400 mt-0.5">
          {new Date().toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* ── Tarjetas de metricas ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {METRICAS.map(({ icono, color, titulo, valor, sub, alerta }) => (
          <Card
            key={titulo}
            shadow="sm"
            radius="lg"
            classNames={{ base: alerta ? 'border border-warning-200' : '' }}
          >
            <CardBody className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-11 h-11 rounded-xl bg-${color}-50 flex items-center justify-center`}>
                  <span className={`text-${color}`}>{icono}</span>
                </div>
                {alerta && <div className="w-2 h-2 rounded-full bg-warning animate-pulse mt-1" />}
              </div>
              <p className="text-2xl font-bold text-foreground">{valor}</p>
              <p className="text-sm font-semibold text-foreground mt-0.5">{titulo}</p>
              <p className="text-xs text-default-400 mt-0.5">{sub}</p>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* ── Grilla de contenido ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Ultimas ventas */}
        <Card shadow="sm" radius="lg">
          <CardHeader className="px-5 py-4 border-b border-divider flex justify-between items-center">
            <h2 className="font-bold text-foreground text-sm flex items-center gap-2">
              <ShoppingBag size={16} className="text-default-400" />
              Ultimas Ventas
            </h2>
            <Button
              size="sm"
              variant="light"
              color="primary"
              endContent={<ArrowRight size={14} />}
              onPress={() => navegar('/ventas')}
              className="text-xs"
            >
              Ver todas
            </Button>
          </CardHeader>
          <CardBody className="p-0">
            {ultimas_ventas.length === 0 ? (
              <div className="py-10 text-center text-default-400">
                <ShoppingBag size={32} className="mx-auto mb-2 text-default-200" />
                <p className="text-sm">Sin ventas registradas</p>
              </div>
            ) : (
              <ul className="divide-y divide-divider">
                {ultimas_ventas.map(venta => (
                  <li key={venta.id} className="flex items-center justify-between px-5 py-3 hover:bg-default-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
                        <ShoppingBag size={14} className="text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">#{String(venta.id).padStart(6, '0')}</p>
                        <p className="text-xs text-default-400">{formatear_fecha(venta.fecha)}</p>
                      </div>
                    </div>
                    <span className="font-bold text-foreground text-sm">S/ {venta.total.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        {/* Productos con stock bajo */}
        <Card shadow="sm" radius="lg">
          <CardHeader className="px-5 py-4 border-b border-divider flex justify-between items-center">
            <h2 className="font-bold text-foreground text-sm flex items-center gap-2">
              <AlertTriangle size={16} className="text-warning" />
              Stock Bajo
            </h2>
            <Button
              size="sm"
              variant="light"
              color="primary"
              endContent={<ArrowRight size={14} />}
              onPress={() => navegar('/productos')}
              className="text-xs"
            >
              Gestionar
            </Button>
          </CardHeader>
          <CardBody className="p-0">
            {productos_stock_bajo.length === 0 ? (
              <div className="py-10 text-center text-default-400">
                <Package size={32} className="mx-auto mb-2 text-default-200" />
                <p className="text-sm text-success font-medium">Todo el inventario tiene stock suficiente</p>
              </div>
            ) : (
              <ul className="divide-y divide-divider">
                {productos_stock_bajo.map(p => (
                  <li key={p.id} className="flex items-center justify-between px-5 py-3 hover:bg-default-50 transition-colors">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{p.nombre}</p>
                      <p className="text-xs text-default-400">{p.categoria}</p>
                    </div>
                    <Chip
                      size="sm"
                      color={p.stock === 0 ? 'danger' : 'warning'}
                      variant="flat"
                    >
                      {p.stock === 0 ? 'Agotado' : `${p.stock} uds`}
                    </Chip>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>

      {/* ── Accesos rapidos — div clickeable (evita button-en-button) ────── */}
      <div className="grid grid-cols-2 gap-4">
        <div
          onClick={() => navegar('/')}
          className="flex items-center gap-4 p-4 rounded-2xl border border-primary-100 bg-primary-50 cursor-pointer hover:bg-primary-100 active:scale-[0.98] transition-all duration-150 shadow-sm select-none"
        >
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
            <ShoppingBag size={22} className="text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-primary-700">Ir al POS</p>
            <p className="text-xs text-primary-500">Registrar una venta</p>
          </div>
          <ArrowRight size={16} className="text-primary-400 flex-shrink-0" />
        </div>

        <div
          onClick={() => navegar('/productos')}
          className="flex items-center gap-4 p-4 rounded-2xl border border-secondary-100 bg-secondary-50 cursor-pointer hover:bg-secondary-100 active:scale-[0.98] transition-all duration-150 shadow-sm select-none"
        >
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
            <Package size={22} className="text-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-secondary-700">Productos</p>
            <p className="text-xs text-secondary-500">Gestionar inventario</p>
          </div>
          <ArrowRight size={16} className="text-secondary-400 flex-shrink-0" />
        </div>
      </div>
    </div>
  )
}
