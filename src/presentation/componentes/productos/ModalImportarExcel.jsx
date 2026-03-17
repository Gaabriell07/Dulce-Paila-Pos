// ModalImportarExcel — usa Portal nativo, sin HeroUI Modal
// Archivo: src/presentation/componentes/productos/ModalImportarExcel.jsx

import { useState, useRef } from 'react'
import { Button, Chip, Spinner } from '@heroui/react'
import { FileSpreadsheet, FolderOpen, Upload, CheckCircle2, AlertCircle, Download, Info, X } from 'lucide-react'
import * as XLSX from 'xlsx'
import Portal from '../ui/Portal.jsx'
import { importar_productos_masivo } from '../../../infrastructure/base_datos/servicio_bd.js'
import toast from 'react-hot-toast'

const PASO = { INSTRUCCIONES: 0, SELECCION: 1, PROCESANDO: 2, RESULTADO: 3 }

const TITULOS = [
  'Importar desde Excel',
  'Confirmar archivo',
  'Importando...',
  null // se pone dinámico
]

export default function ModalImportarExcel({ abierto, al_cerrar, al_completar }) {
  const [paso, set_paso] = useState(PASO.INSTRUCCIONES)
  const [nombre_archivo, set_nombre_archivo] = useState('')
  const [fuente, set_fuente] = useState(null)
  const [resultado, set_resultado] = useState(null)
  const ref_input = useRef(null)

  if (!abierto) return null

  function reiniciar() {
    set_paso(PASO.INSTRUCCIONES)
    set_nombre_archivo('')
    set_fuente(null)
    set_resultado(null)
  }

  function cerrar() {
    reiniciar()
    al_cerrar()
  }

  // ── Seleccionar archivo ──────────────────────────────────────────────────
  async function seleccionar() {
    if (window.electronAPI) {
      const ruta = await window.electronAPI.seleccionar_excel()
      if (!ruta) return
      set_nombre_archivo(ruta.split(/[\\/]/).pop())
      set_fuente({ tipo: 'ruta', ruta })
      set_paso(PASO.SELECCION)
    } else {
      ref_input.current?.click()
    }
  }

  function al_seleccionar(e) {
    const archivo = e.target.files?.[0]
    if (!archivo) return
    set_nombre_archivo(archivo.name)
    set_fuente({ tipo: 'blob', archivo })
    set_paso(PASO.SELECCION)
    e.target.value = ''
  }

  // ── Procesar el Excel ────────────────────────────────────────────────────
  async function importar() {
    set_paso(PASO.PROCESANDO)
    try {
      const res = await procesar(fuente)
      set_resultado(res)
      if (res.exito) al_completar?.()
    } catch (err) {
      set_resultado({ exito: false, error: err.message || 'Error desconocido' })
    }
    set_paso(PASO.RESULTADO)
  }

  async function procesar(fuente) {
    return new Promise((ok, fail) => {
      function analizar(buf) {
        try {
          const libro = XLSX.read(new Uint8Array(buf), { type: 'array' })
          const hoja  = libro.Sheets[libro.SheetNames[0]]
          const filas = XLSX.utils.sheet_to_json(hoja, { raw: false, defval: '' })

          if (!filas.length) return ok({ exito: false, error: 'El archivo no tiene datos' })

          const norm = filas.map(f => {
            const n = {}
            Object.keys(f).forEach(k => { n[k.toLowerCase().trim()] = String(f[k]).trim() })
            return n
          })

          if (!('nombre' in norm[0]) || !('precio' in norm[0])) {
            return ok({ exito: false, error: 'El Excel debe tener las columnas "nombre" y "precio"' })
          }

          const validos = [], errores = []
          norm.forEach((f, i) => {
            if (!f.nombre) { errores.push(`Fila ${i + 2}: nombre vacio`); return }
            const precio = parseFloat(f.precio)
            if (isNaN(precio) || precio <= 0) { errores.push(`Fila ${i + 2}: precio invalido`); return }
            validos.push({
              nombre:      f.nombre,
              precio,
              stock:       parseInt(f.stock) || 0,
              categoria:   f.categoria || 'Importados',
              imagen_ruta: f.imagen || null
            })
          })

          if (!validos.length) return ok({ exito: false, error: 'No se encontraron productos validos' })

          const creados = importar_productos_masivo(validos)
          ok({ exito: true, cantidad: creados.length, errores })
        } catch (e) { fail(new Error('Error procesando el Excel: ' + e.message)) }
      }

      if (fuente.tipo === 'blob') {
        const reader = new FileReader()
        reader.onload  = e => analizar(e.target.result)
        reader.onerror = () => fail(new Error('No se pudo leer el archivo'))
        reader.readAsArrayBuffer(fuente.archivo)
      } else {
        // Electron: leer archivo del disco
        window.electronAPI.leer_imagen_base64(fuente.ruta).then(b64 => {
          if (!b64) { fail(new Error('No se pudo leer el archivo desde el disco')); return }
          // b64 es "data:...;base64,<datos>"
          const datos = b64.includes(',') ? b64.split(',')[1] : b64
          const bin   = atob(datos)
          const arr   = new Uint8Array(bin.length)
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i)
          analizar(arr.buffer)
        }).catch(fail)
      }
    })
  }

  // ── Descargar plantilla ──────────────────────────────────────────────────
  function descargar_plantilla() {
    const datos = [
      { nombre: 'Helado de Chocolate', precio: 5.00, stock: 20, categoria: 'Clasicos',   imagen: 'chocolate.webp' },
      { nombre: 'Helado de Vainilla',  precio: 4.50, stock: 15, categoria: 'Clasicos',   imagen: 'vainilla.webp'  },
      { nombre: 'Helado de Fresa',     precio: 4.50, stock: 10, categoria: 'Tropicales', imagen: 'fresa.webp'     },
    ]
    const hoja = XLSX.utils.json_to_sheet(datos)
    hoja['!cols'] = [{ wch: 28 }, { wch: 8 }, { wch: 8 }, { wch: 14 }, { wch: 18 }]
    const libro = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(libro, hoja, 'Productos')
    XLSX.writeFile(libro, 'plantilla_productos.xlsx')
    toast.success('Plantilla descargada')
  }

  const titulo = paso === PASO.RESULTADO
    ? (resultado?.exito ? '¡Importacion exitosa!' : 'Error en la importacion')
    : TITULOS[paso]

  return (
    <Portal>
      <input
        ref={ref_input}
        type="file"
        accept=".xlsx,.xls"
        onChange={al_seleccionar}
        className="hidden"
        aria-hidden="true"
      />

      {/* Overlay */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
        onClick={paso === PASO.PROCESANDO ? undefined : cerrar}
      >
        {/* Caja del modal */}
        <div
          className="bg-background rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          onClick={e => e.stopPropagation()}
        >

          {/* ── Header ─────────────────────────────────────────────── */}
          <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-divider">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-success-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileSpreadsheet size={18} className="text-success" />
              </div>
              <span className="text-base font-bold text-foreground">{titulo}</span>
            </div>
            {paso !== PASO.PROCESANDO && (
              <button onClick={cerrar} className="text-default-400 hover:text-default-600 p-1 rounded-lg flex-shrink-0" type="button" aria-label="Cerrar">
                <X size={18} />
              </button>
            )}
          </div>

          {/* Indicador de progreso propio (barra simple, sin HeroUI Progress) */}
          <div className="flex gap-1 px-6 pt-3">
            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= paso ? 'bg-primary' : 'bg-default-200'}`}
              />
            ))}
          </div>

          {/* ── Cuerpo ─────────────────────────────────────────────── */}
          <div className="px-6 py-5">

            {/* PASO 0: Instrucciones */}
            {paso === PASO.INSTRUCCIONES && (
              <div className="space-y-4">
                <div className="bg-primary-50 border border-primary-100 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Info size={14} className="text-primary flex-shrink-0" />
                    <p className="text-sm font-bold text-primary-700">Formato requerido del Excel</p>
                  </div>
                  <div className="overflow-x-auto rounded-lg border border-primary-100">
                    <table className="text-xs w-full">
                      <thead className="bg-primary-100">
                        <tr>
                          {['nombre *', 'precio *', 'stock', 'categoria', 'imagen'].map(h => (
                            <th key={h} className="text-left px-2.5 py-2 text-primary-700 font-bold whitespace-nowrap">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-white">
                        <tr>
                          <td className="px-2.5 py-2 text-default-600">Helado Fresa</td>
                          <td className="px-2.5 py-2 text-default-600">4.50</td>
                          <td className="px-2.5 py-2 text-default-600">20</td>
                          <td className="px-2.5 py-2 text-default-600">Clasicos</td>
                          <td className="px-2.5 py-2 text-default-600">fresa.webp</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[11px] text-primary-500 mt-2">* Columnas obligatorias</p>
                </div>

                <button
                  type="button"
                  onClick={descargar_plantilla}
                  className="w-full py-2.5 px-4 rounded-xl border-2 border-dashed border-default-200 text-default-500 hover:border-primary hover:text-primary text-sm font-medium transition-all duration-150 flex items-center justify-center gap-2"
                >
                  <Download size={15} />
                  Descargar plantilla de ejemplo (.xlsx)
                </button>
              </div>
            )}

            {/* PASO 1: Archivo seleccionado */}
            {paso === PASO.SELECCION && (
              <div className="space-y-3">
                <div className="bg-success-50 border border-success-200 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-success rounded-xl flex items-center justify-center flex-shrink-0">
                    <FileSpreadsheet size={19} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-success-700 text-sm truncate">{nombre_archivo}</p>
                    <p className="text-xs text-success-500 mt-0.5">Archivo listo para importar</p>
                  </div>
                  <CheckCircle2 size={20} className="text-success flex-shrink-0" />
                </div>
                <div className="bg-warning-50 border border-warning-200 rounded-xl p-3 flex gap-2">
                  <AlertCircle size={14} className="text-warning flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-warning-700">
                    Los productos se agregaran al inventario existente sin borrar los actuales.
                  </p>
                </div>
              </div>
            )}

            {/* PASO 2: Procesando */}
            {paso === PASO.PROCESANDO && (
              <div className="py-10 flex flex-col items-center gap-4">
                <Spinner size="lg" color="success" />
                <div className="text-center">
                  <p className="text-sm font-semibold text-foreground">Procesando archivo...</p>
                  <p className="text-xs text-default-400 mt-1">Validando y guardando productos</p>
                </div>
              </div>
            )}

            {/* PASO 3: Resultado */}
            {paso === PASO.RESULTADO && resultado && (
              <div className="space-y-3">
                {resultado.exito ? (
                  <div className="text-center py-3">
                    <div className="w-16 h-16 bg-success-50 rounded-full flex items-center justify-center mx-auto mb-3 border-4 border-success-100">
                      <CheckCircle2 size={30} className="text-success" />
                    </div>
                    <p className="text-xl font-bold text-foreground">{resultado.cantidad} productos importados</p>
                    {resultado.errores?.length > 0 && (
                      <p className="text-xs text-warning-600 mt-1">{resultado.errores.length} filas omitidas por errores</p>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-3">
                    <div className="w-16 h-16 bg-danger-50 rounded-full flex items-center justify-center mx-auto mb-3 border-4 border-danger-100">
                      <AlertCircle size={30} className="text-danger" />
                    </div>
                    <p className="text-base font-bold text-foreground mb-2">No se pudo importar</p>
                    <p className="text-sm text-danger-600 bg-danger-50 rounded-xl p-3">{resultado.error}</p>
                  </div>
                )}

                {resultado.errores?.length > 0 && (
                  <div className="bg-warning-50 rounded-xl p-3 max-h-28 overflow-y-auto">
                    <p className="text-xs font-bold text-warning-700 mb-1">Filas omitidas:</p>
                    {resultado.errores.map((e, i) => (
                      <p key={i} className="text-xs text-warning-600">• {e}</p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── Botones ─────────────────────────────────────────────── */}
          <div className="px-6 pb-6 flex gap-2">
            {paso === PASO.INSTRUCCIONES && (
              <>
                <Button variant="flat" onPress={cerrar} radius="lg" className="flex-1">Cancelar</Button>
                <Button color="success" onPress={seleccionar} radius="lg" className="flex-1 font-bold text-white" startContent={<FolderOpen size={15} />}>
                  Seleccionar Excel
                </Button>
              </>
            )}
            {paso === PASO.SELECCION && (
              <>
                <Button variant="flat" onPress={reiniciar} radius="lg" className="flex-1">Elegir otro</Button>
                <Button color="success" onPress={importar} radius="lg" className="flex-1 font-bold text-white" startContent={<Upload size={15} />}>
                  Importar ahora
                </Button>
              </>
            )}
            {paso === PASO.RESULTADO && (
              resultado?.exito ? (
                <>
                  <Button variant="flat" onPress={reiniciar} radius="lg" className="flex-1">Importar otro</Button>
                  <Button color="primary" onPress={cerrar} radius="lg" className="flex-1 font-bold">Finalizar</Button>
                </>
              ) : (
                <>
                  <Button variant="flat" onPress={reiniciar} radius="lg" className="flex-1">Reintentar</Button>
                  <Button color="default" onPress={cerrar} radius="lg" className="flex-1">Cerrar</Button>
                </>
              )
            )}
          </div>

        </div>
      </div>
    </Portal>
  )
}
