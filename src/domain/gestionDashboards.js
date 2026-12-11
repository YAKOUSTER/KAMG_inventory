import { CONTENT_CATEGORIES, resolveContentCategory } from './content.js'
import { upcomingEvents, eventIsSortie } from './events.js'
import { isCurrentMember, personDisplayName } from './person.js'
import { currentSeasonId } from './seasons.js'

export function infosDashboard(pages = []) {
  const drafts = pages.filter((page) => page.publie === false)
  const published = pages.filter((page) => page.publie !== false)
  const cards = [
    { label: 'Contenus', value: pages.length, to: '/contenus' },
    { label: 'Publiés', value: published.length, to: '/contenus' },
    {
      label: drafts.length === 1 ? 'Brouillon' : 'Brouillons',
      value: drafts.length,
      to: '/contenus',
    },
    ...CONTENT_CATEGORIES.map((category) => {
      const value = pages.filter((page) => resolveContentCategory(page) === category.id).length
      return { label: category.label, value, to: '/contenus' }
    }).filter((card) => card.value > 0),
  ]
  const recent = [...pages]
    .sort((a, b) => String(b.updatedAt || b.datePublication || '').localeCompare(a.updatedAt || a.datePublication || ''))
    .slice(0, 6)
  return { cards, drafts: drafts.slice(0, 8), recent }
}

export function membresDashboard(people = [], { pendingMembers = 0 } = {}) {
  const season = currentSeasonId()
  const current = people.filter((person) => isCurrentMember(person))
  const cards = [
    { label: 'Personnes', value: people.length, to: '/personnes' },
    { label: `Membres ${season}`, value: current.length, to: '/adhesions' },
  ]
  if (Number(pendingMembers) > 0) {
    cards.unshift({
      label: Number(pendingMembers) === 1 ? 'Inscription à ranger' : 'Inscriptions à ranger',
      value: Number(pendingMembers),
      to: '/a-ranger',
    })
  }
  const recent = [...people]
    .sort((a, b) =>
      String(b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''),
    )
    .slice(0, 6)
    .map((person) => ({
      id: person.id,
      nom: personDisplayName(person) || 'Sans nom',
    }))
  return { cards, recent }
}

export function calendrierDashboard(events = [], now = new Date()) {
  const upcoming = upcomingEvents(events, now)
  const unpublished = events.filter((event) => event.publie === false)
  const sorties = upcoming.filter((event) => eventIsSortie(event) || event.type === 'sortie')
  const cards = [
    { label: 'À venir', value: upcoming.length, to: '/agenda' },
    { label: 'Sorties', value: sorties.length, to: '/agenda' },
  ]
  if (unpublished.length) {
    cards.push({
      label: unpublished.length === 1 ? 'Non publié' : 'Non publiés',
      value: unpublished.length,
      to: '/agenda',
    })
  }
  return {
    cards,
    upcoming: upcoming.slice(0, 8),
    unpublished: unpublished.slice(0, 6),
  }
}
