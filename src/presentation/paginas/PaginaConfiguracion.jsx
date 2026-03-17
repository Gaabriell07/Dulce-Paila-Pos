// PaginaConfiguracion — corregida: labels separados del input para evitar superposicion
// Archivo: src/presentation/paginas/PaginaConfiguracion.jsx

import { useState, useEffect } from 'react'
import { Card, CardBody, CardHeader, Button, Switch, Divider } from '@heroui/react'
import { Save, Store, Printer, Database, RefreshCw, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

const CLAVE_CONFIG = 'heladeria_configuracion'

const CONFIG_DEFECTO = {
  nombre_heladeria: 'Heladeria El Glaciar',
  direccion: 'Av. Principal 123, Lima',
  telefono: '01-234-5678',
  mensaje_recibo: 'Gracias por su compra. Vuelva pronto.',
  moneda: 'S/',
  cajero_defecto: 'Cajero',
  imprimir_automatico: false,
}

export default function PaginaConfiguracion() {
  const [config, set_config] = useState(CONFIG_DEFECTO)
  const [guardado, set_guardado] = useState(false)

  useEffect(() => {
    try {
      const guardada = localStorage.getItem(CLAVE_CONFIG)
      if (guardada) set_config({ ...CONFIG_DEFECTO, ...JSON.parse(guardada) })
    } catch {}
  }, [])

  function campo(clave, valor) {
    set_config(p => ({ ...p, [clave]: valor }))
    set_guardado(false)
  }

  function guardar() {
    try {
      localStorage.setItem(CLAVE_CONFIG, JSON.stringify(config))
      set_guardado(true)
      toast.success('Configuracion guardada correctamente')
      setTimeout(() => set_guardado(false), 3000)
    } catch {
      toast.error('Error al guardar la configuracion')
    }
  }

  function restaurar() {
    set_config(CONFIG_DEFECTO)
    set_guardado(false)
    toast('Configuracion restaurada a valores por defecto', { icon: 'ℹ️' })
  }

  function limpiar_datos() {
    if (!window.confirm('Esto eliminara TODOS los productos y ventas guardados.\n\nEsta accion no se puede deshacer. ¿Continuar?')) return
    const cfg = localStorage.getItem(CLAVE_CONFIG)
    localStorage.clear()
    if (cfg) localStorage.setItem(CLAVE_CONFIG, cfg)
    toast.success('Datos eliminados. Recargando...')
    setTimeout(() => window.location.reload(), 1500)
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-default-50">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-foreground">Configuracion</h1>
          <p className="text-sm text-default-400 mt-0.5">Personaliza el sistema POS para tu negocio</p>
        </div>
        <Button
          color={guardado ? 'success' : 'primary'}
          radius="lg"
          onPress={guardar}
          startContent={guardado ? <CheckCircle size={16} /> : <Save size={16} />}
          className="font-bold"
        >
          {guardado ? 'Guardado' : 'Guardar cambios'}
        </Button>
      </div>

      <div className="max-w-2xl space-y-5">

        {/* ── Datos del negocio ─────────────────────────────────────────── */}
        <Card shadow="sm" radius="lg">
          <CardHeader className="px-5 py-4 border-b border-divider flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
              <Store size={16} className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">Datos del Negocio</p>
              <p className="text-xs text-default-400">Informacion que aparece en los recibos impresos</p>
            </div>
          </CardHeader>
          <CardBody className="p-5 space-y-4">

            {/* Usando campos nativos con label separado para evitar bug de superposicion */}
            <CampoTexto
              label="Nombre de la Heladeria"
              valor={config.nombre_heladeria}
              onChange={v => campo('nombre_heladeria', v)}
              placeholder="Ej: Heladeria El Glaciar"
            />
            <CampoTexto
              label="Direccion"
              valor={config.direccion}
              onChange={v => campo('direccion', v)}
              placeholder="Ej: Av. Principal 123, Lima"
            />
            <CampoTexto
              label="Telefono"
              valor={config.telefono}
              onChange={v => campo('telefono', v)}
              placeholder="Ej: 01-234-5678"
            />
            <CampoTextoLargo
              label="Mensaje del recibo"
              valor={config.mensaje_recibo}
              onChange={v => campo('mensaje_recibo', v)}
              placeholder="Ej: Gracias por su compra. Vuelva pronto."
            />

          </CardBody>
        </Card>

        {/* ── Opciones de venta ─────────────────────────────────────────── */}
        <Card shadow="sm" radius="lg">
          <CardHeader className="px-5 py-4 border-b border-divider flex items-center gap-3">
            <div className="w-8 h-8 bg-secondary-50 rounded-lg flex items-center justify-center">
              <Printer size={16} className="text-secondary" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">Opciones de Venta</p>
              <p className="text-xs text-default-400">Configuracion del punto de venta y recibos</p>
            </div>
          </CardHeader>
          <CardBody className="p-5 space-y-4">

            <div className="grid grid-cols-2 gap-4">
              <CampoTexto
                label="Simbolo de moneda"
                valor={config.moneda}
                onChange={v => campo('moneda', v)}
                placeholder="S/"
              />
              <CampoTexto
                label="Nombre del cajero"
                valor={config.cajero_defecto}
                onChange={v => campo('cajero_defecto', v)}
                placeholder="Cajero"
              />
            </div>

            {/* Switch de impresion automatica */}
            <div className="flex items-center justify-between p-4 bg-default-50 rounded-xl border border-default-200">
              <div>
                <p className="text-sm font-semibold text-foreground">Imprimir automaticamente</p>
                <p className="text-xs text-default-400 mt-0.5">
                  Enviar recibo a impresora al confirmar cada venta
                </p>
              </div>
              <Switch
                isSelected={config.imprimir_automatico}
                onValueChange={v => campo('imprimir_automatico', v)}
                color="primary"
                size="sm"
              />
            </div>

          </CardBody>
        </Card>

        {/* ── Vista previa del recibo ──────────────────────────────────── */}
        <Card shadow="sm" radius="lg">
          <CardHeader className="px-5 py-4 border-b border-divider flex items-center gap-3">
            <div className="w-8 h-8 bg-default-100 rounded-lg flex items-center justify-center">
              <Printer size={16} className="text-default-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">Vista Previa del Recibo</p>
              <p className="text-xs text-default-400">Asi se vera el ticket al imprimir</p>
            </div>
          </CardHeader>
          <CardBody className="p-5">
            <div className="bg-white border border-default-200 rounded-xl p-5 font-mono text-center text-xs leading-relaxed text-default-600 max-w-xs mx-auto shadow-sm">
              <p className="font-bold text-base text-foreground tracking-wide uppercase mb-1">
                {config.nombre_heladeria || 'Nombre de la Heladeria'}
              </p>
              <p className="text-default-500">{config.direccion || 'Direccion'}</p>
              <p className="text-default-500">Tel: {config.telefono || 'Telefono'}</p>
              <div className="border-t border-dashed border-default-300 my-2" />
              <p>Recibo N°: <strong>#000001</strong></p>
              <p>Fecha: {new Date().toLocaleDateString('es-PE')}</p>
              <div className="border-t border-dashed border-default-300 my-2" />
              <p className="text-default-500 italic">{config.mensaje_recibo}</p>
            </div>
          </CardBody>
        </Card>

        {/* ── Zona de peligro ───────────────────────────────────────────── */}
        <Card shadow="sm" radius="lg" className="border border-danger-200">
          <CardHeader className="px-5 py-4 border-b border-divider flex items-center gap-3">
            <div className="w-8 h-8 bg-danger-50 rounded-lg flex items-center justify-center">
              <Database size={16} className="text-danger" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">Gestion de Datos</p>
              <p className="text-xs text-danger-400">Zona de peligro — acciones permanentes</p>
            </div>
          </CardHeader>
          <CardBody className="p-5 flex flex-row gap-3 flex-wrap">
            <Button
              variant="flat"
              color="warning"
              size="sm"
              startContent={<RefreshCw size={13} />}
              onPress={restaurar}
              radius="lg"
            >
              Restaurar configuracion
            </Button>
            <Button
              color="danger"
              size="sm"
              onPress={limpiar_datos}
              radius="lg"
              className="font-bold"
            >
              Limpiar todos los datos
            </Button>
          </CardBody>
        </Card>

      </div>
    </div>
  )
}

// ─── Componentes de campo nativo con label separado ───────────────────────────
// Soluciona el bug de HeroUI Input con labelPlacement="outside" cuando hay valor

function CampoTexto({ label, valor, onChange, placeholder }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold text-foreground">{label}</label>
      <input
        type="text"
        value={valor}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="
          w-full px-4 py-2.5 text-sm text-foreground
          bg-background border border-default-300 rounded-xl
          outline-none transition-all duration-150
          placeholder:text-default-300
          focus:border-primary focus:ring-2 focus:ring-primary/20
          hover:border-default-400
        "
      />
    </div>
  )
}

function CampoTextoLargo({ label, valor, onChange, placeholder }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold text-foreground">{label}</label>
      <textarea
        value={valor}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        rows={2}
        className="
          w-full px-4 py-2.5 text-sm text-foreground
          bg-background border border-default-300 rounded-xl
          outline-none transition-all duration-150 resize-none
          placeholder:text-default-300
          focus:border-primary focus:ring-2 focus:ring-primary/20
          hover:border-default-400
        "
      />
    </div>
  )
}
