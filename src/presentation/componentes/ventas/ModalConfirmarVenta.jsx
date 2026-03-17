// ModalConfirmarVenta — usa Portal nativo para salir del overflow:hidden
// Archivo: src/presentation/componentes/ventas/ModalConfirmarVenta.jsx

import { useState } from 'react'
import { Button, Divider, Spinner, Chip } from '@heroui/react'
import { CheckCircle, Printer, Receipt, ShoppingBag, X } from 'lucide-react'
import { useCarrito } from '../carrito/contexto_carrito.jsx'
import Portal from '../ui/Portal.jsx'
import { ejecutar_registrar_venta, generar_html_recibo } from '../../../application/casos_uso/registrar_venta.js'
import toast from 'react-hot-toast'

export default function ModalConfirmarVenta({ abierto, al_cerrar, al_completar }) {
  const { items, total, vaciar_carrito } = useCarrito()
  const [procesando, set_procesando] = useState(false)
  const [venta_completada, set_venta_completada] = useState(null)
  const [imprimiendo, set_imprimiendo] = useState(false)

  if (!abierto) return null

  function cerrar() {
    if (venta_completada && al_completar) al_completar()
    set_venta_completada(null)
    set_procesando(false)
    al_cerrar()
  }

  async function confirmar() {
    set_procesando(true)
    try {
      const resultado = ejecutar_registrar_venta(items)
      vaciar_carrito()
      set_venta_completada(resultado)
      toast.success('Venta registrada correctamente')
    } catch (error) {
      toast.error(error.message || 'Error al registrar la venta')
      set_procesando(false)
    }
  }

  // ── Ver / Imprimir recibo ────────────────────────────────────────────────
  // En Electron: guarda el HTML en disco y lo abre en el navegador
  // predeterminado del sistema (Edge, Chrome, Firefox, etc.)
  // El cliente puede imprimir desde el navegador con Ctrl+P
  // En modo desarrollo (navegador): usa un iframe oculto
  async function imprimir() {
    if (!venta_completada) return
    set_imprimiendo(true)

    const html = generar_html_recibo(venta_completada.venta, venta_completada.detalle)

    try {
      if (window.electronAPI) {
        // Electron: abrir en el navegador predeterminado del sistema
        const resultado = await window.electronAPI.imprimir_recibo(html)
        if (resultado?.exito) {
          toast.success('Recibo abierto en tu navegador — presiona Ctrl+P para imprimir')
        } else {
          toast.error('No se pudo abrir el recibo: ' + (resultado?.error || 'error desconocido'))
        }
      } else {
        // Modo desarrollo sin Electron: usar iframe oculto
        const iframe = document.createElement('iframe')
        iframe.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;border:0'
        document.body.appendChild(iframe)
        iframe.contentWindow.document.open()
        iframe.contentWindow.document.write(html)
        iframe.contentWindow.document.close()
        iframe.onload = () => {
          try { iframe.contentWindow.focus(); iframe.contentWindow.print() } catch {}
          setTimeout(() => { try { document.body.removeChild(iframe) } catch {} }, 2000)
        }
        toast.success('Dialogo de impresion abierto')
      }
    } catch (error) {
      console.error('Error al imprimir:', error)
      toast.error('No se pudo abrir el recibo')
    } finally {
      set_imprimiendo(false)
    }
  }

  return (
    <Portal>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
        onClick={procesando ? undefined : cerrar}
      >
        <div
          className="bg-background rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
          onClick={e => e.stopPropagation()}
        >

          {/* ── VISTA EXITO ──────────────────────────────────────────── */}
          {venta_completada ? (
            <>
              <div className="flex items-center justify-between px-5 pt-5 pb-0">
                <span />
                <button onClick={cerrar} className="text-default-400 hover:text-default-600 p-1 rounded-lg" type="button" aria-label="Cerrar">
                  <X size={18} />
                </button>
              </div>

              <div className="px-6 pb-2 pt-2 text-center">
                <div className="w-20 h-20 rounded-full bg-success-50 border-4 border-success-100 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={36} className="text-success" />
                </div>
                <h2 className="text-xl font-bold text-foreground">Venta Completada</h2>
                <div className="inline-flex items-center gap-1.5 mt-1.5 mb-3 px-3 py-1 rounded-full bg-success-50 border border-success-200">
                  <span className="text-xs font-semibold text-success-700">
                    Recibo #{String(venta_completada.venta.id).padStart(6, '0')}
                  </span>
                </div>
                <div className="bg-success-50 rounded-2xl py-4 px-6 mb-3">
                  <p className="text-xs text-success-600 font-medium mb-1">Total cobrado</p>
                  <p className="text-4xl font-bold text-success-700">
                    S/ {venta_completada.venta.total.toFixed(2)}
                  </p>
                </div>
                <p className="text-xs text-default-400 mb-4">
                  {venta_completada.detalle.length} producto{venta_completada.detalle.length !== 1 ? 's' : ''} •{' '}
                  {new Date(venta_completada.venta.fecha).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              <div className="px-6 pb-6 flex flex-col gap-2">
                <Button
                  variant="flat"
                  color="primary"
                  fullWidth
                  radius="lg"
                  onPress={imprimir}
                  isDisabled={imprimiendo}
                  startContent={imprimiendo ? <Spinner size="sm" color="current" /> : <Printer size={16} />}
                >
                  {imprimiendo ? 'Abriendo recibo...' : 'Ver / Imprimir Recibo'}
                </Button>
                <Button
                  color="primary"
                  fullWidth
                  radius="lg"
                  onPress={cerrar}
                  className="font-bold shadow-sm shadow-primary/25"
                  startContent={<ShoppingBag size={16} />}
                >
                  Nueva Venta
                </Button>
              </div>
            </>
          ) : (

            /* ── VISTA CONFIRMACION ──────────────────────────────────── */
            <>
              <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-divider">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center">
                    <Receipt size={18} className="text-primary" />
                  </div>
                  <span className="text-lg font-bold text-foreground">Confirmar Venta</span>
                </div>
                {!procesando && (
                  <button onClick={cerrar} className="text-default-400 hover:text-default-600 p-1 rounded-lg" type="button" aria-label="Cerrar">
                    <X size={18} />
                  </button>
                )}
              </div>

              <div className="px-5 py-4">
                <div className="bg-default-50 rounded-xl p-3 max-h-52 overflow-y-auto space-y-1.5 mb-4">
                  {items.map(item => (
                    <div key={item.producto.id} className="flex justify-between items-center py-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-bold text-white bg-default-400 rounded-full px-2 py-0.5 flex-shrink-0">
                          {item.cantidad}x
                        </span>
                        <span className="text-sm text-foreground truncate">{item.producto.nombre}</span>
                      </div>
                      <span className="text-sm font-semibold text-foreground flex-shrink-0 ml-3">
                        S/ {(item.producto.precio * item.cantidad).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t-2 border-dashed border-default-200 pt-3 flex items-center justify-between">
                  <span className="font-bold text-foreground">TOTAL</span>
                  <span className="text-3xl font-bold text-foreground">S/ {total.toFixed(2)}</span>
                </div>
              </div>

              <div className="px-5 pb-5 flex gap-2">
                <Button variant="flat" onPress={cerrar} isDisabled={procesando} radius="lg" className="flex-1">
                  Cancelar
                </Button>
                <Button
                  color="primary"
                  onPress={confirmar}
                  isDisabled={procesando}
                  radius="lg"
                  className="flex-1 font-bold h-11 shadow-md shadow-primary/30"
                >
                  {procesando ? (
                    <span className="flex items-center gap-2">
                      <Spinner size="sm" color="white" />
                      Procesando...
                    </span>
                  ) : `Cobrar S/ ${total.toFixed(2)}`}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </Portal>
  )
}
