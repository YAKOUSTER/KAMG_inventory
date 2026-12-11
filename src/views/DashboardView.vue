<template>
  <div>
    <div class="d-flex flex-wrap align-center ga-3 page-header">
      <h1 class="text-h4 page-title">Accueil</h1>
    </div>

    <div class="home-shortcuts">
      <router-link
        v-for="card in shortcuts"
        :key="card.id"
        :to="card.to"
        class="home-shortcut kamg-card"
      >
        <v-badge
          :content="card.badge"
          color="warning"
          :model-value="Boolean(card.badge)"
          location="top end"
        >
          <span class="home-shortcut__icon" aria-hidden="true">
            <v-icon size="32">{{ card.icon }}</v-icon>
          </span>
        </v-badge>
        <span class="home-shortcut__title">{{ card.title }}</span>
      </router-link>
    </div>

    <GestionStaffByDomain />
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useInventoryStore } from '@/stores/inventory'
import { gestionHomeShortcuts } from '@/domain/gestionNav'
import GestionStaffByDomain from '@/components/GestionStaffByDomain.vue'

const auth = useAuthStore()
const inventory = useInventoryStore()

onMounted(() => inventory.refresh().catch(() => {}))

const shortcuts = computed(() =>
  gestionHomeShortcuts(auth.user, { pendingMembers: Number(inventory.stats?.pendingMembers) || 0 }),
)
</script>

<style scoped>
.home-shortcuts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  max-width: 720px;
}

.home-shortcut {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  min-height: 148px;
  padding: 22px 22px 20px;
  text-decoration: none;
  color: inherit;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.home-shortcut:hover {
  transform: translateY(-2px);
  box-shadow: var(--kamg-shadow-hover);
}

.home-shortcut__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: rgba(106, 140, 105, 0.14);
  color: var(--kamg-deep);
}

.home-shortcut__title {
  font-size: 1.15rem;
  font-weight: 750;
  letter-spacing: -0.03em;
  line-height: 1.25;
  color: var(--kamg-ink);
}

@media (max-width: 600px) {
  .home-shortcuts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .home-shortcut {
    min-height: 0;
    gap: 10px;
    padding: 14px 12px;
  }

  .home-shortcut__icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
  }

  .home-shortcut__icon :deep(.v-icon) {
    font-size: 22px !important;
  }

  .home-shortcut__title {
    font-size: 0.92rem;
  }
}
</style>
