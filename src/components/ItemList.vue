<script>
import ItemCard from './ItemCard.vue'

export default {
  components: { ItemCard },
  props: { items: Array, favorites: Array },
  emits: ['select']
}
</script>

<template>
  <div class="grid">
    <ItemCard v-for="game in items" :key="game.id" :item="game"
      :favorite="favorites.includes(game.id)" @select="$emit('select', $event)" />
  </div>
</template>
