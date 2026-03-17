// Hook personalizado: useProductos
// Archivo: src/presentation/hooks/useProductos.js
// Encapsula la logica de carga, busqueda y CRUD de productos

import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  obtener_productos,
  obtener_categorias,
  crear_producto,
  actualizar_producto,
  eliminar_producto
} from '../../infrastructure/base_datos/servicio_bd.js'
import toast from 'react-hot-toast'

export function useProductos() {
  const [productos, set_productos] = useState([])
  const [cargando, set_cargando] = useState(true)
  const [busqueda, set_busqueda] = useState('')
  const [categoria_activa, set_categoria_activa] = useState('Todas')
  const [categorias, set_categorias] = useState(['Todas'])

  // Cargar productos desde la fuente de datos
  const cargar = useCallback(() => {
    set_cargando(true)
    try {
      set_productos(obtener_productos())
      set_categorias(obtener_categorias())
    } catch (error) {
      toast.error('Error al cargar los productos')
      console.error(error)
    } finally {
      set_cargando(false)
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  // Filtrado reactivo por busqueda y categoria
  const productos_filtrados = useMemo(() => {
    return productos.filter(p => {
      const coincide_texto = p.nombre.toLowerCase().includes(busqueda.toLowerCase())
      const coincide_cat = categoria_activa === 'Todas' || p.categoria === categoria_activa
      return coincide_texto && coincide_cat
    })
  }, [productos, busqueda, categoria_activa])

  // Crear un nuevo producto
  const agregar = useCallback((datos) => {
    try {
      const nuevo = crear_producto(datos)
      toast.success(`"${nuevo.nombre}" creado correctamente`)
      cargar()
      return nuevo
    } catch (error) {
      toast.error(error.message || 'Error al crear el producto')
      throw error
    }
  }, [cargar])

  // Actualizar un producto existente
  const editar = useCallback((id, datos) => {
    try {
      const actualizado = actualizar_producto(id, datos)
      toast.success('Producto actualizado correctamente')
      cargar()
      return actualizado
    } catch (error) {
      toast.error(error.message || 'Error al actualizar')
      throw error
    }
  }, [cargar])

  // Eliminar (logicamente) un producto
  const borrar = useCallback((id, nombre) => {
    try {
      eliminar_producto(id)
      toast.success(`"${nombre}" eliminado`)
      cargar()
    } catch (error) {
      toast.error(error.message || 'Error al eliminar')
    }
  }, [cargar])

  return {
    // Estado
    productos,
    productos_filtrados,
    categorias,
    cargando,
    busqueda,
    categoria_activa,
    // Setters
    set_busqueda,
    set_categoria_activa,
    // Acciones
    cargar,
    agregar,
    editar,
    borrar
  }
}
