<script>
export default {
  props: { filters: Array, query: String, category: String, onlyFavorites: Boolean },
  emits: ['update:query', 'update:category', 'update:onlyFavorites']
}
</script>

<template>
  <div class="filters">
    <input type="search" placeholder="Поиск по названию" aria-label="Поиск по названию"
      :value="query" @input="$emit('update:query', $event.target.value)">
    <button v-for="name in ['', ...filters]" :key="name" :aria-pressed="category === name"
      @click="$emit('update:category', name)">{{ name || 'Все' }}</button>
    <button :aria-pressed="onlyFavorites" @click="$emit('update:onlyFavorites', !onlyFavorites)">
      ♥ Избранное
    </button>
  </div>
</template>
