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

    <section v-if="staffGroups.length" class="home-staff">
      <h2 class="home-staff__heading">Droits par domaine</h2>
      <div class="home-staff__grid">
        <article v-for="group in staffGroups" :key="group.id" class="home-staff__card kamg-card">
          <div class="home-staff__card-head">
            <v-icon size="20" aria-hidden="true">{{ group.icon }}</v-icon>
            <h3 class="home-staff__title">{{ group.title }}</h3>
          </div>
          <ul v-if="group.people.length" class="home-staff__list">
            <li v-for="person in group.people" :key="person.id">{{ person.nom }}</li>
          </ul>
          <p v-else class="home-staff__empty">Personne pour le moment</p>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useInventoryStore } from '@/stores/inventory'
import { gestionHomeShortcuts, staffByGestionDomain } from '@/domain/gestionNav'
import { api } from '@/services/api'

const auth = useAuthStore()
const inventory = useInventoryStore()
const staff = ref([])

onMounted(() => {
  inventory.refresh().catch(() => {})
  api
    .gestionStaff()
    .then((users) => {
      staff.value = Array.isArray(users) ? users : []
    })
    .catch(() => {
      staff.value = []
    })
})

const shortcuts = computed(() =>
  gestionHomeShortcuts(auth.user, { pendingMembers: Number(inventory.stats?.pendingMembers) || 0 }),
)
const staffGroups = computed(() => (staff.value.length ? staffByGestionDomain(staff.value) : []))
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
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .home-shortcut {
    min-height: 0;
    flex-direction: row;
    align-items: center;
    gap: 14px;
    padding: 16px;
  }
}

.home-staff {
  margin-top: 36px;
  max-width: 960px;
}

.home-staff__heading {
  margin: 0 0 14px;
  font-size: 1.05rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  color: var(--kamg-ink);
}

.home-staff__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.home-staff__card {
  padding: 18px 18px 16px;
}

.home-staff__card-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  color: var(--kamg-deep);
}

.home-staff__title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  color: var(--kamg-ink);
}

.home-staff__list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--kamg-ink);
  font-size: 0.92rem;
  line-height: 1.35;
}

.home-staff__empty {
  margin: 0;
  color: var(--kamg-muted);
  font-size: 0.88rem;
}

@media (max-width: 600px) {
  .home-staff {
    margin-top: 28px;
  }

  .home-staff__grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}
</style>
