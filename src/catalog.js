async function readJson(name) {
  const response = await fetch('/data/' + name + '.json')
  if (!response.ok) throw new Error(name)
  return response.json()
}

export async function loadCatalog() {
  const [items, filters, states] = await Promise.all(
    ['items', 'filters', 'ui_states'].map(readJson)
  )
  const hasText = value => typeof value === 'string' && value.trim()
  const validGame = game => Number.isSafeInteger(game.id) && game.id > 0 &&
    hasText(game.title) && filters.includes(game.category) &&
    Number.isInteger(game.minutes) && game.minutes > 0 && game.minutes <= 600

  if (!Array.isArray(filters) || !filters.length || !filters.every(hasText) ||
      new Set(filters).size !== filters.length ||
      !Array.isArray(items) || !items.every(validGame) ||
      new Set(items.map(game => game.id)).size !== items.length ||
      !['loading', 'error', 'empty', 'success'].every(key => hasText(states[key]))) {
    throw new Error('Некорректная структура каталога')
  }
  return { items, filters, states }
}
