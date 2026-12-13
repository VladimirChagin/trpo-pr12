<script>
import { loadCatalog } from './catalog'
import FilterPanel from './components/FilterPanel.vue'
import ItemList from './components/ItemList.vue'

export default {
  components: { FilterPanel, ItemList },
  data() {
    return {
      items: [], filters: [], states: {}, query: '', category: '',
      favorites: [], onlyFavorites: false, loading: true, error: false
    }
  },
  computed: {
    visibleItems() {
      const term = this.query.trim().toLowerCase()
      return this.items.filter(game =>
        (!this.category || game.category === this.category) &&
        (!this.onlyFavorites || this.favorites.includes(game.id)) &&
        game.title.toLowerCase().includes(term)
      )
    },
    count() {
      return this.visibleItems.length
    }
  },
  mounted() {
    this.refresh()
  },
  methods: {
    async refresh() {
      this.loading = true
      this.error = false
      try {
        const catalog = await loadCatalog(states => { this.states = states })
        this.items = catalog.items
        this.filters = catalog.filters
      } catch {
        this.error = true
      } finally {
        this.loading = false
      }
    },
    toggleFavorite(id) {
      if (this.favorites.includes(id)) {
        this.favorites = this.favorites.filter(value => value !== id)
      } else {
        this.favorites.push(id)
      }
    },
    reset() {
      this.category = ''
      this.query = ''
      this.onlyFavorites = false
    }
  }
}
</script>

<template>
  <header><span class="logo">⚄</span> Игротека</header>
  <main>
    <div class="heading">
      <h1>Настольные игры</h1>
    </div>
    <p v-if="loading" role="status">{{ states.loading || 'Загрузка…' }}</p>
    <section v-else-if="error" role="alert">
      <p>{{ states.error || 'Ошибка загрузки данных' }}</p>
      <button @click="refresh">Повторить</button>
    </section>
    <template v-else>
      <FilterPanel v-model:query="query" v-model:category="category"
        v-model:only-favorites="onlyFavorites" :filters="filters" />
      <section v-if="!count" class="empty">
        <h2>{{ states.empty }}</h2>
        <button @click="reset">Сбросить фильтры</button>
      </section>
      <template v-else>
        <p role="status">{{ states.success }} {{ count }} из {{ items.length }}</p>
        <ItemList :items="visibleItems" :favorites="favorites" @select="toggleFavorite" />
      </template>
    </template>
  </main>
</template>
