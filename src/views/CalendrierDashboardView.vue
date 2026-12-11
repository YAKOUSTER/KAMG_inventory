<template>
  <div>
    <div class="d-flex flex-wrap align-center ga-3 page-header">
      <h1 class="text-h4 page-title">Calendrier du cercle</h1>
      <v-spacer />
      <v-btn class="d-none d-md-inline-flex" variant="tonal" to="/agenda">Événements</v-btn>
      <v-btn v-if="canWriteEvents" color="primary" to="/agenda/nouveau" prepend-icon="mdi-plus">
        Ajouter
      </v-btn>
    </div>

    <DomainStatCards :cards="dashboard.cards" />

    <div class="home-columns">
      <section>
        <div class="section-label">Prochains événements</div>
        <div v-if="dashboard.upcoming.length" class="kamg-card pa-2">
          <v-list lines="two" class="pa-0">
            <v-list-item
              v-for="event in dashboard.upcoming"
              :key="event.id"
              :to="{ name: 'event-detail', params: { id: event.id } }"
              :title="event.titre"
              :subtitle="displayEventWhen(event)"
            />
          </v-list>
        </div>
        <p v-else class="text-medium-emphasis">Aucun événement à venir.</p>
      </section>
      <section v-if="dashboard.unpublished.length">
        <div class="section-label">Non publiés</div>
        <div class="kamg-card pa-2">
          <v-list lines="two" class="pa-0">
            <v-list-item
              v-for="event in dashboard.unpublished"
              :key="event.id"
              :to="{ name: 'event-detail', params: { id: event.id } }"
              :title="event.titre"
              :subtitle="displayEventWhen(event) || 'Brouillon'"
            />
          </v-list>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/services/api'
import { canWriteLibreEvents } from '@/domain/auth'
import { displayEventWhen } from '@/domain/calendarViews'
import { calendrierDashboard } from '@/domain/gestionDashboards'
import DomainStatCards from '@/components/DomainStatCards.vue'

const auth = useAuthStore()
const events = ref([])
const canWriteEvents = computed(() => canWriteLibreEvents(auth.user))

onMounted(async () => {
  events.value = await api.events().catch(() => [])
})

const dashboard = computed(() => calendrierDashboard(events.value))
</script>

<style scoped>
.home-columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}
</style>
