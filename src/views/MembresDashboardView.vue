<template>
  <div>
    <div class="d-flex flex-wrap align-center ga-3 page-header">
      <h1 class="text-h4 page-title">Membres</h1>
      <v-spacer />
      <v-btn class="d-none d-md-inline-flex" variant="tonal" to="/adhesions">Adhésions</v-btn>
      <v-btn v-if="auth.can('people.write')" color="primary" to="/personnes/nouvelle" prepend-icon="mdi-plus">
        Nouvelle fiche
      </v-btn>
    </div>

    <DomainStatCards :cards="dashboard.cards" />

    <div class="home-columns">
      <section v-if="auth.can('people.write')">
        <div class="section-label">À ranger</div>
        <div v-if="pending.length" class="kamg-card pa-2">
          <v-list lines="two" class="pa-0">
            <v-list-item
              v-for="account in pending"
              :key="account.id"
              to="/a-ranger"
              :title="account.nom"
              :subtitle="account.email || account.login || 'Inscription en attente'"
            />
          </v-list>
        </div>
        <p v-else class="text-medium-emphasis">Personne en attente.</p>
      </section>
      <section>
        <div class="section-label">Dernières fiches</div>
        <div v-if="dashboard.recent.length" class="kamg-card pa-2">
          <v-list lines="two" class="pa-0">
            <v-list-item
              v-for="person in dashboard.recent"
              :key="person.id"
              :to="{ name: 'person-detail', params: { id: person.id } }"
              :title="person.nom"
            />
          </v-list>
        </div>
        <p v-else class="text-medium-emphasis">Aucune fiche pour le moment.</p>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useInventoryStore } from '@/stores/inventory'
import { api } from '@/services/api'
import { membresDashboard } from '@/domain/gestionDashboards'
import DomainStatCards from '@/components/DomainStatCards.vue'

const auth = useAuthStore()
const inventory = useInventoryStore()
const pending = ref([])

onMounted(() => {
  inventory.refresh().catch(() => {})
  if (auth.can('people.read')) {
    api
      .pendingMembers()
      .then((list) => {
        pending.value = Array.isArray(list) ? list.slice(0, 8) : []
      })
      .catch(() => {
        pending.value = []
      })
  }
})

const dashboard = computed(() =>
  membresDashboard(inventory.people, {
    pendingMembers: Number(inventory.stats?.pendingMembers) || pending.value.length,
  }),
)
</script>

<style scoped>
.home-columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}
</style>
