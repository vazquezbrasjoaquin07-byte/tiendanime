<script setup>
import { EDITORIALES } from '@/config/tienda'

const anio = new Date().getFullYear()
</script>

<template>
  <footer class="pie">
    <div class="contenedor pie__interior">
      <section class="pie__marca" aria-labelledby="pie-marca">
        <h2 id="pie-marca" class="pie__logo">Tienda<strong>nime</strong></h2>
        <p>La tienda de mangas para lectores de todos los tamaños de biblioteca.</p>
      </section>

      <nav class="pie__columna" aria-labelledby="pie-explorar">
        <h2 id="pie-explorar" class="pie__titulo">Explorar</h2>
        <ul>
          <li><router-link to="/catalogo">Catálogo</router-link></li>
          <li><router-link to="/asistente">Asistente con IA</router-link></li>
          <li><router-link to="/favoritos">Mis favoritos</router-link></li>
        </ul>
      </nav>

      <nav class="pie__columna" aria-labelledby="pie-editoriales">
        <h2 id="pie-editoriales" class="pie__titulo">Editoriales</h2>
        <ul>
          <li v-for="e in EDITORIALES" :key="e.id">
            <router-link :to="{ name: 'catalogo', query: { editorial: e.id } }">{{ e.nombre }}</router-link>
          </li>
        </ul>
      </nav>
    </div>

    <div class="pie__legal">
      <div class="contenedor">
        <p>
          © {{ anio }} Tiendanime · Proyecto académico. Datos de mangas:
          <a href="https://anilist.co" target="_blank" rel="noopener noreferrer">AniList API</a>. Editoriales, precios y stock son de ejemplo (simulados).
        </p>
      </div>
    </div>
  </footer>
</template>
