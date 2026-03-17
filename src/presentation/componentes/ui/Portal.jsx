// Portal nativo de React — monta sus hijos directamente en document.body
// Archivo: src/presentation/componentes/ui/Portal.jsx
// Esto soluciona el problema de modales que se cierran instantaneamente
// cuando el layout padre tiene overflow:hidden

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

export default function Portal({ children }) {
  const contenedor = useRef(null)

  if (!contenedor.current) {
    contenedor.current = document.createElement('div')
    contenedor.current.setAttribute('data-portal', 'heladeria-pos')
  }

  useEffect(() => {
    document.body.appendChild(contenedor.current)
    return () => {
      if (document.body.contains(contenedor.current)) {
        document.body.removeChild(contenedor.current)
      }
    }
  }, [])

  return createPortal(children, contenedor.current)
}
