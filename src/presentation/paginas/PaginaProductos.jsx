// PaginaProductos — modales propios con Portal nativo (sin HeroUI Modal)
// Archivo: src/presentation/paginas/PaginaProductos.jsx

import { useState, useEffect } from 'react'
import {
  Table, TableHeader, TableColumn, TableBody, TableRow, TableCell,
  Button, Chip, Tooltip, Spinner
} from '@heroui/react'
import { Plus, Pencil, Trash2, Package, Upload, Save, AlertTriangle, Search, X } from 'lucide-react'
import ModalImportarExcel from '../componentes/productos/ModalImportarExcel.jsx'
import Portal from '../componentes/ui/Portal.jsx'
import {
  obtener_productos,
  crear_producto,
  actualizar_producto,
  eliminar_producto
} from '../../infrastructure/base_datos/servicio_bd.js'
import toast from 'react-hot-toast'

const CATEGORIAS = ['Clasicos', 'Tropicales', 'Premium', 'Especiales', 'Paletas', 'Bebidas', 'Importados', 'General']
const FORM_VACIO  = { nombre: '', precio: '', stock: '', categoria: 'General', imagen_ruta: '' }

export default function PaginaProductos() {
  const [productos,   set_productos]   = useState([])
  const [cargando,    set_cargando]    = useState(true)
  const [busqueda,    set_busqueda]    = useState('')

  const [modal_form,     set_modal_form]     = useState(false)
  const [modal_excel,    set_modal_excel]    = useState(false)
  const [modal_eliminar, set_modal_eliminar] = useState(false)

  const [formulario, set_formulario] = useState(FORM_VACIO)
  const [editando_id, set_editando_id] = useState(null)
  const [a_eliminar,  set_a_eliminar]  = useState(null)

  useEffect(() => { cargar() }, [])

  function cargar() {
    set_cargando(true)
    try   { set_productos(obtener_productos()) }
    catch { toast.error('Error al cargar productos') }
    finally { set_cargando(false) }
  }

  function f(k, v) { set_formulario(p => ({ ...p, [k]: v })) }

  function abrir_nuevo() {
    set_formulario(FORM_VACIO)
    set_editando_id(null)
    set_modal_form(true)
  }

  function abrir_editar(prod) {
    set_formulario({
      nombre:      prod.nombre,
      precio:      String(prod.precio),
      stock:       String(prod.stock),
      categoria:   prod.categoria,
      imagen_ruta: prod.imagen_ruta || ''
    })
    set_editando_id(prod.id)
    set_modal_form(true)
  }

  function guardar() {
    if (!formulario.nombre.trim()) { toast.error('El nombre es requerido'); return }
    const precio = parseFloat(formulario.precio)
    if (isNaN(precio) || precio <= 0) { toast.error('El precio debe ser mayor a 0'); return }
    try {
      const datos = {
        nombre:      formulario.nombre.trim(),
        precio,
        stock:       parseInt(formulario.stock) || 0,
        categoria:   formulario.categoria,
        imagen_ruta: formulario.imagen_ruta.trim() || null
      }
      if (editando_id) { actualizar_producto(editando_id, datos); toast.success('Producto actualizado') }
      else             { crear_producto(datos); toast.success('Producto creado') }
      set_modal_form(false)
      cargar()
    } catch (e) { toast.error(e.message || 'Error al guardar') }
  }

  function pedir_eliminar(prod) { set_a_eliminar(prod); set_modal_eliminar(true) }

  function ejecutar_eliminar() {
    if (!a_eliminar) return
    try {
      eliminar_producto(a_eliminar.id)
      toast.success(`"${a_eliminar.nombre}" eliminado`)
      set_modal_eliminar(false)
      set_a_eliminar(null)
      cargar()
    } catch (e) { toast.error(e.message || 'Error al eliminar') }
  }

  const filtrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.categoria.toLowerCase().includes(busqueda.toLowerCase())
  )

  function celda(prod, col) {
    switch (col) {
      case 'nombre':    return <span className="font-semibold text-foreground text-sm">{prod.nombre}</span>
      case 'categoria': return <Chip size="sm" variant="flat" color="primary" className="text-xs">{prod.categoria}</Chip>
      case 'precio':    return <span className="font-bold text-foreground">S/ {prod.precio.toFixed(2)}</span>
      case 'stock': {
        const color = prod.stock === 0 ? 'danger' : prod.stock <= 5 ? 'warning' : 'success'
        return <Chip size="sm" variant="flat" color={color} className="font-semibold">{prod.stock} uds</Chip>
      }
      case 'acciones':
        return (
          <div className="flex items-center gap-1 justify-center">
            <Tooltip content="Editar" size="sm" color="primary" closeDelay={0}>
              <Button isIconOnly size="sm" variant="light" color="primary" onPress={() => abrir_editar(prod)}>
                <Pencil size={14} />
              </Button>
            </Tooltip>
            <Tooltip content="Eliminar" size="sm" color="danger" closeDelay={0}>
              <Button isIconOnly size="sm" variant="light" color="danger" onPress={() => pedir_eliminar(prod)}>
                <Trash2 size={14} />
              </Button>
            </Tooltip>
          </div>
        )
      default: return prod[col]
    }
  }

  const columnas = [
    { key: 'nombre',    label: 'PRODUCTO'  },
    { key: 'categoria', label: 'CATEGORIA' },
    { key: 'precio',    label: 'PRECIO'    },
    { key: 'stock',     label: 'STOCK'     },
    { key: 'acciones',  label: 'ACCIONES'  },
  ]

  return (
    <div className="flex flex-col h-full overflow-hidden bg-default-50">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="bg-background border-b border-divider px-6 py-4 flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-xl font-bold text-foreground">Gestion de Productos</h1>
            <p className="text-sm text-default-400 mt-0.5">
              {productos.length} producto{productos.length !== 1 ? 's' : ''} en inventario
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="flat" color="default" startContent={<Upload size={15} />} onPress={() => set_modal_excel(true)} size="sm" radius="lg">
              Importar Excel
            </Button>
            <Button color="primary" startContent={<Plus size={15} />} onPress={abrir_nuevo} size="sm" radius="lg" className="font-semibold shadow-sm shadow-primary/20">
              Nuevo Producto
            </Button>
          </div>
        </div>

        <div className="relative max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-default-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por nombre o categoria..."
            value={busqueda}
            onChange={e => set_busqueda(e.target.value)}
            className="campo-input pl-9"
          />
        </div>
      </div>

      {/* ── Tabla ───────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-auto px-6 py-4">
        <Table
          aria-label="Tabla de productos"
          shadow="none"
          radius="lg"
          classNames={{
            wrapper: 'border border-divider shadow-none bg-background',
            th: 'bg-default-100 text-default-500 text-xs font-bold uppercase tracking-wide',
            td: 'py-3',
            tr: 'hover:bg-default-50 transition-colors',
          }}
        >
          <TableHeader columns={columnas}>
            {col => <TableColumn key={col.key} align={col.key === 'acciones' ? 'center' : 'start'}>{col.label}</TableColumn>}
          </TableHeader>
          <TableBody
            items={filtrados}
            isLoading={cargando}
            loadingContent={<div className="flex items-center gap-2 py-8 justify-center"><Spinner size="sm" color="primary" /><span className="text-sm text-default-400">Cargando...</span></div>}
            emptyContent={
              <div className="flex flex-col items-center justify-center py-14">
                <Package size={40} className="mb-3 text-default-200" />
                <p className="font-semibold text-default-500">Sin productos</p>
                <p className="text-sm mt-1 text-default-400">Agrega tu primer producto o importa desde Excel</p>
                <Button color="primary" variant="flat" size="sm" radius="lg" className="mt-4" onPress={abrir_nuevo} startContent={<Plus size={14} />}>
                  Agregar producto
                </Button>
              </div>
            }
          >
            {prod => (
              <TableRow key={prod.id}>
                {col => <TableCell>{celda(prod, col)}</TableCell>}
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          MODAL FORMULARIO — renderizado via Portal fuera del overflow:hidden
      ══════════════════════════════════════════════════════════════════ */}
      {modal_form && (
        <Portal>
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
            onClick={() => set_modal_form(false)}
          >
            <div
              className="bg-background rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-divider">
                <h2 className="text-lg font-bold text-foreground">
                  {editando_id ? 'Editar Producto' : 'Nuevo Producto'}
                </h2>
                <button onClick={() => set_modal_form(false)} className="text-default-400 hover:text-default-600 p-1 rounded-lg" type="button" aria-label="Cerrar">
                  <X size={18} />
                </button>
              </div>

              {/* Formulario */}
              <div className="px-6 py-5 space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-foreground">Nombre <span className="text-danger">*</span></label>
                  <input type="text" value={formulario.nombre} onChange={e => f('nombre', e.target.value)} placeholder="Ej: Helado de Chocolate" className="campo-input" autoFocus />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-foreground">Precio (S/) <span className="text-danger">*</span></label>
                    <input type="number" step="0.10" min="0" value={formulario.precio} onChange={e => f('precio', e.target.value)} placeholder="0.00" className="campo-input" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-foreground">Stock</label>
                    <input type="number" min="0" value={formulario.stock} onChange={e => f('stock', e.target.value)} placeholder="0" className="campo-input" />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-foreground">Categoria</label>
                  <select value={formulario.categoria} onChange={e => f('categoria', e.target.value)} className="campo-input">
                    {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-foreground">Imagen <span className="text-default-400 font-normal text-xs">(opcional)</span></label>
                  <input type="text" value={formulario.imagen_ruta} onChange={e => f('imagen_ruta', e.target.value)} placeholder="/data/imagenes/producto.webp" className="campo-input" />
                </div>
              </div>

              {/* Botones */}
              <div className="px-6 pb-6 flex gap-2">
                <Button variant="flat" onPress={() => set_modal_form(false)} radius="lg" className="flex-1">Cancelar</Button>
                <Button color="primary" onPress={guardar} radius="lg" className="flex-1 font-bold" startContent={<Save size={15} />}>
                  {editando_id ? 'Actualizar' : 'Crear Producto'}
                </Button>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          MODAL ELIMINAR — renderizado via Portal
      ══════════════════════════════════════════════════════════════════ */}
      {modal_eliminar && (
        <Portal>
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
            onClick={() => set_modal_eliminar(false)}
          >
            <div
              className="bg-background rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 px-6 pt-5 pb-4 border-b border-divider">
                <div className="w-9 h-9 bg-danger-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <AlertTriangle size={18} className="text-danger" />
                </div>
                <span className="font-bold text-foreground text-lg">Eliminar Producto</span>
              </div>
              <div className="px-6 py-4">
                <p className="text-sm text-default-600">
                  ¿Estas seguro de eliminar <strong className="text-foreground">"{a_eliminar?.nombre}"</strong>?
                </p>
                <p className="text-xs text-default-400 mt-1">Esta accion no se puede deshacer.</p>
              </div>
              <div className="px-6 pb-6 flex gap-2">
                <Button variant="flat" onPress={() => set_modal_eliminar(false)} radius="lg" className="flex-1">Cancelar</Button>
                <Button color="danger" onPress={ejecutar_eliminar} radius="lg" className="flex-1 font-bold">Eliminar</Button>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {/* Modal Excel (ya usa Portal internamente) */}
      <ModalImportarExcel
        abierto={modal_excel}
        al_cerrar={() => set_modal_excel(false)}
        al_completar={() => { set_modal_excel(false); cargar() }}
      />
    </div>
  )
}
