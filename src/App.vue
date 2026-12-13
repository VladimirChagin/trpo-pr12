<script>
import { loadCatalog } from './catalog'
import FilterPanel from './components/FilterPanel.vue'
import ItemList from './components/ItemList.vue'

export default {
  components: { FilterPanel, ItemList },
  data() {
    return {
      creating: false, title: '', genre: '', minutes: 30, invalid: false,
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
    addGame() {
      this.invalid = !this.title.trim()
      if (this.invalid) return
      const id = this.items.reduce((max, game) => Math.max(max, game.id), 0) + 1
      this.items.unshift({ id, title: this.title.trim(), category: this.genre, minutes: this.minutes })
      this.reset()
      this.creating = false
    },
    openForm() {
      this.title = ''
      this.minutes = 30
      this.genre = this.category || this.filters[0]
      this.invalid = false
      this.creating = true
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
      <button v-if="!loading && !error && !creating" class="primary" @click="openForm">＋ Добавить игру</button>
    </div>
    <form v-if="creating" @submit.prevent="addGame">
      <label>Название
        <input v-model="title" maxlength="70" aria-required="true" :aria-invalid="invalid"
          @input="invalid = false">
        <small v-if="invalid" role="alert">Введите название игры</small>
      </label>
      <label>Категория
        <select v-model="genre"><option v-for="name in filters" :key="name">{{ name }}</option></select>
      </label>
      <label>Время, мин
        <input v-model.number="minutes" type="number" min="1" max="600" required>
      </label>
      <button class="primary">Добавить</button>
      <button type="button" @click="creating = false">Отмена</button>
    </form>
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
