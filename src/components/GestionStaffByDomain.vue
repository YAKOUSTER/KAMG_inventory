<template>
  <section class="home-staff">
    <h2 class="home-staff__heading">Personnes avec des accès spéciaux</h2>
    <p v-if="loading" class="home-staff__empty">Chargement des personnes…</p>
    <p v-else-if="error" class="home-staff__empty">{{ error }}</p>
    <template v-else>
      <div v-if="allRoleGroups.length" class="home-staff__all kamg-card">
        <div v-for="roleGroup in allRoleGroups" :key="roleGroup.id" class="home-staff__role-block">
          <div class="home-staff__role">{{ roleGroup.label }}</div>
          <ul class="home-staff__names">
            <li v-for="person in roleGroup.people" :key="person.id">{{ person.nom }}</li>
          </ul>
        </div>
      </div>
      <p v-else class="home-staff__empty">Personne pour le moment</p>

      <h3 class="home-staff__subheading">Droits par domaine</h3>
      <div class="home-staff__grid">
        <article v-for="group in groups" :key="group.id" class="home-staff__card kamg-card">
          <div class="home-staff__card-head">
            <v-icon size="20" aria-hidden="true">{{ group.icon }}</v-icon>
            <h3 class="home-staff__title">{{ group.title }}</h3>
          </div>
          <ul v-if="group.people.length" class="home-staff__list">
            <li v-for="roleGroup in staffRoleGroups(group.people)" :key="roleGroup.id" class="home-staff__role-block">
              <div class="home-staff__role">{{ roleGroup.label }}</div>
              <ul class="home-staff__names">
                <li v-for="person in roleGroup.people" :key="person.id">{{ person.nom }}</li>
              </ul>
            </li>
          </ul>
          <p v-else class="home-staff__empty">Personne pour le moment</p>
        </article>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { gestionStaffEntries, staffByGestionDomain, staffRoleGroups } from '@/domain/gestionNav'
import { api } from '@/services/api'

const staff = ref([])
const loading = ref(true)
const error = ref('')

onMounted(() => {
  api
    .gestionStaff()
    .then((users) => {
      staff.value = Array.isArray(users) ? users : []
      error.value = ''
    })
    .catch((err) => {
      staff.value = []
      error.value = err?.message || 'Impossible de charger les droits.'
    })
    .finally(() => {
      loading.value = false
    })
})

const groups = computed(() => staffByGestionDomain(staff.value))
const allRoleGroups = computed(() => staffRoleGroups(gestionStaffEntries(staff.value)))
</script>

<style scoped>
.home-staff {
  margin-top: 20px;
  margin-bottom: 8px;
  max-width: 960px;
}

.home-staff__heading {
  margin: 0 0 14px;
  font-size: 1.05rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  color: var(--kamg-ink);
}

.home-staff__subheading {
  margin: 22px 0 14px;
  font-size: 1.05rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  color: var(--kamg-ink);
}

.home-staff__all {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 24px;
  padding: 18px;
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
  gap: 10px;
  color: var(--kamg-ink);
  font-size: 0.92rem;
  line-height: 1.35;
}

.home-staff__role-block {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.home-staff__role {
  font-weight: 750;
  letter-spacing: -0.02em;
  color: var(--kamg-ink);
}

.home-staff__names {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.home-staff__empty {
  margin: 0;
  color: var(--kamg-muted);
  font-size: 0.88rem;
}

@media (max-width: 600px) {
  .home-staff {
    margin-top: 16px;
    margin-bottom: 8px;
  }

  .home-staff__heading,
  .home-staff__subheading {
    margin-bottom: 10px;
    font-size: 1rem;
  }

  .home-staff__all,
  .home-staff__grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .home-staff__all,
  .home-staff__card {
    padding: 14px;
  }
}
</style>
