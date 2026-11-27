import { ref } from 'vue'

const toasts = ref([])
let contador = 0

export function useToast() {
  function cerrar(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function mostrar(mensaje, { tipo = 'info', duracion = 3400 } = {}) {
    const id = ++contador
    toasts.value = [...toasts.value.slice(-2), { id, mensaje, tipo }]
    setTimeout(() => cerrar(id), duracion)
    return id
  }

  return { toasts, mostrar, cerrar }
}
