import { reactive, ref, shallowRef } from 'vue'
export function useAsync(funcion, { cargandoInicial = false } = {}) {
  const datos = shallowRef(null)
  const cargando = ref(cargandoInicial)
  const error = shallowRef(null)
  let ultimaLlamada = 0

  async function ejecutar(...argumentos) {
    const miLlamada = ++ultimaLlamada
    cargando.value = true
    error.value = null
    try {
      const resultado = await funcion(...argumentos)
      if (miLlamada === ultimaLlamada) datos.value = resultado
      return resultado
    } catch (fallo) {
      if (miLlamada === ultimaLlamada) error.value = fallo
      return null
    } finally {
      if (miLlamada === ultimaLlamada) cargando.value = false
    }
  }

  return reactive({ datos, cargando, error, ejecutar })
}
