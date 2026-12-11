<template>
  <div class="stats">
    <router-link v-for="card in cards" :key="card.label" :to="card.to" class="stat kamg-card">
      <div class="stat__value">{{ card.value }}</div>
      <div class="stat__label">{{ card.label }}</div>
    </router-link>
  </div>
</template>

<script setup>
defineProps({
  cards: { type: Array, default: () => [] },
})
</script>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
  margin-bottom: 2rem;
}
.stat {
  text-decoration: none;
  color: inherit;
  padding: 16px 18px;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.stat:hover {
  transform: translateY(-2px);
  box-shadow: var(--kamg-shadow-hover);
}
.stat__value {
  font-size: 1.55rem;
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.1;
  color: var(--kamg-ink);
}
.stat__label {
  margin-top: 6px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--kamg-muted);
}
</style>
