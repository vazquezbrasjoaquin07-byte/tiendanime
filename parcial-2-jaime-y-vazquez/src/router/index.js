import { createRouter, createWebHistory } from 'vue-router'
import { useToast } from '@/composables/useToast'

const NOMBRE_SITIO = 'Tiendanime'

const routes = [
  {
    path: '/',
    name: 'inicio',
    component: () => import('@/views/InicioView.vue'),
    meta: { titulo: 'Tu tienda de mangas' },
  },
  {
    path: '/catalogo',
    name: 'catalogo',
    component: () => import('@/views/CatalogoView.vue'),
    meta: { titulo: 'Catálogo' },
  },
  {
    path: '/detalle/:id(\\d+)',
    name: 'detalle',
    component: () => import('@/views/DetalleView.vue'),
    props: true,
    meta: { titulo: 'Detalle' },
  },
  {
    path: '/favoritos',
    name: 'favoritos',
    component: () => import('@/views/FavoritosView.vue'),
    meta: { titulo: 'Favoritos' },
  },
  {
    path: '/asistente',
    name: 'asistente',
    component: () => import('@/views/AsistenteView.vue'),
    meta: { titulo: 'Asistente Otaku' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'no-encontrado',
    redirect: () => {
      useToast().mostrar('Esa página no existe. Te llevamos al inicio.', { tipo: 'info' })
      return { name: 'inicio' }
    },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, posicionGuardada) {
    if (posicionGuardada) return posicionGuardada
    if (to.path === from.path) return false
    return { top: 0 }
  },
})

router.afterEach((to) => {
  const titulo = to.meta?.titulo
  document.title = titulo ? `${titulo} · ${NOMBRE_SITIO}` : NOMBRE_SITIO
})

export default router
