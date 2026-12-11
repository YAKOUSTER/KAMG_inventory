<template>
  <div>
    <div class="d-flex flex-wrap align-center ga-3 page-header">
      <h1 class="text-h4 page-title">Information du cercle</h1>
      <v-spacer />
      <v-btn class="d-none d-md-inline-flex" variant="tonal" to="/contenus">Contenus</v-btn>
      <v-btn v-if="auth.can('content.write')" color="primary" to="/contenus/nouveau" prepend-icon="mdi-plus">
        Ajouter
      </v-btn>
    </div>

    <DomainStatCards :cards="dashboard.cards" />

    <div class="home-columns">
      <section>
        <div class="section-label">Brouillons</div>
        <div v-if="dashboard.drafts.length" class="kamg-card pa-2">
          <v-list lines="two" class="pa-0">
            <v-list-item
              v-for="page in dashboard.drafts"
              :key="page.id"
              :to="auth.can('content.write') ? { name: 'content-edit', params: { id: page.id } } : '/contenus'"
              :title="page.titre"
              subtitle="Brouillon"
            />
          </v-list>
        </div>
        <p v-else class="text-medium-emphasis">Aucun brouillon.</p>
      </section>
      <section>
        <div class="section-label">Derniers contenus</div>
        <div v-if="dashboard.recent.length" class="kamg-card pa-2">
          <v-list lines="two" class="pa-0">
            <v-list-item
              v-for="page in dashboard.recent"
              :key="page.id"
              :to="auth.can('content.write') ? { name: 'content-edit', params: { id: page.id } } : '/contenus'"
              :title="page.titre"
              :subtitle="page.publie === false ? 'Brouillon' : 'Publié'"
            />
          </v-list>
        </div>
        <p v-else class="text-medium-emphasis">Aucun contenu pour le moment.</p>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/services/api'
import { infosDashboard } from '@/domain/gestionDashboards'
import DomainStatCards from '@/components/DomainStatCards.vue'

const auth = useAuthStore()
const pages = ref([])

onMounted(async () => {
  pages.value = await api.pages().catch(() => [])
})

const dashboard = computed(() => infosDashboard(pages.value))
</script>

<style scoped>
.home-columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}
</style>
