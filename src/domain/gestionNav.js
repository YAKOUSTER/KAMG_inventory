import { can, ROLES } from './auth.js'
import { isDisabledUser, isPendingPlacement } from './memberAccount.js'

export const GESTION_AREAS = [
  {
    id: 'accueil',
    title: 'Accueil',
    fullTitle: 'Accueil gestionnaire',
    short: 'Accueil',
    icon: 'mdi-home-outline',
    activeIcon: 'mdi-home',
    links: [{ to: '/', title: 'Accueil', icon: 'mdi-home-outline', permission: 'items.read', exact: true }],
  },
  {
    id: 'infos',
    title: 'Information',
    fullTitle: 'Information du cercle',
    short: 'Infos',
    icon: 'mdi-book-open-page-variant-outline',
    activeIcon: 'mdi-book-open-page-variant',
    links: [
      {
        to: '/infos',
        title: 'Tableau de bord',
        icon: 'mdi-view-dashboard-outline',
        permission: 'content.read',
        exact: true,
      },
      {
        to: '/contenus',
        title: 'Contenus',
        icon: 'mdi-book-open-page-variant-outline',
        permission: 'content.read',
        match: ['/contenus'],
      },
    ],
  },
  {
    id: 'membres',
    title: 'Membres',
    fullTitle: 'Membres et invités',
    short: 'Membres',
    icon: 'mdi-account-group-outline',
    activeIcon: 'mdi-account-group',
    links: [
      {
        to: '/membres',
        title: 'Tableau de bord',
        icon: 'mdi-view-dashboard-outline',
        permission: 'people.read',
        exact: true,
      },
      {
        to: '/adhesions',
        title: 'Adhésions',
        icon: 'mdi-account-check-outline',
        permission: 'people.read',
        match: ['/adhesions'],
      },
      {
        to: '/personnes',
        title: 'Personnes',
        icon: 'mdi-account-group-outline',
        permission: 'people.read',
        match: ['/personnes'],
      },
      {
        to: '/a-ranger',
        title: 'À ranger',
        icon: 'mdi-account-clock-outline',
        permission: 'people.write',
        match: ['/a-ranger'],
      },
    ],
  },
  {
    id: 'calendrier',
    title: 'Calendrier',
    fullTitle: 'Gestion calendrier',
    short: 'Agenda',
    icon: 'mdi-calendar-month-outline',
    activeIcon: 'mdi-calendar-month',
    links: [
      {
        to: '/calendrier',
        title: 'Tableau de bord',
        icon: 'mdi-view-dashboard-outline',
        permissionAny: ['agenda.read', 'agenda.write', 'agenda.libre'],
        exact: true,
      },
      {
        to: '/agenda',
        title: 'Événements',
        icon: 'mdi-calendar-month-outline',
        permissionAny: ['agenda.read', 'agenda.write', 'agenda.libre'],
        match: ['/agenda'],
        exclude: ['/agenda/presences'],
      },
      {
        to: '/agenda/presences',
        title: 'Présences',
        icon: 'mdi-table',
        permissionAny: ['agenda.read', 'agenda.write', 'agenda.libre'],
        match: ['/agenda/presences'],
      },
    ],
  },
  {
    id: 'costume',
    title: 'Inventaire',
    fullTitle: 'Gestion inventaire',
    short: 'Inventaire',
    icon: 'mdi-hanger',
    activeIcon: 'mdi-hanger',
    links: [
      {
        to: '/inventaire',
        title: 'Tableau de bord',
        icon: 'mdi-view-dashboard-outline',
        permission: 'items.read',
        exact: true,
      },
      {
        to: '/inventaire/fiches',
        title: 'Fiches',
        icon: 'mdi-hanger',
        permission: 'items.read',
        match: ['/inventaire/fiches', '/pieces'],
      },
      {
        to: '/emprunts',
        title: 'Emprunts',
        icon: 'mdi-swap-horizontal',
        permission: 'loans.read',
        match: ['/emprunts'],
      },
      {
        to: '/panier',
        title: 'Panier',
        icon: 'mdi-cart-outline',
        permission: 'loans.write',
        match: ['/panier'],
        toolbar: false,
      },
    ],
  },
  {
    id: 'parametres',
    title: 'Paramètres',
    fullTitle: 'Paramètres',
    short: 'Réglages',
    icon: 'mdi-cog-outline',
    activeIcon: 'mdi-cog',
    links: [
      {
        to: '/parametres',
        title: 'Paramètres',
        icon: 'mdi-cog-outline',
        permission: 'settings.manage',
        match: ['/parametres'],
      },
      {
        to: '/utilisateurs',
        title: 'Comptes et accès',
        icon: 'mdi-account-key-outline',
        permission: 'users.manage',
        match: ['/utilisateurs'],
      },
      {
        to: '/journal',
        title: 'Journal',
        icon: 'mdi-history',
        permission: 'audit.read',
        match: ['/journal'],
      },
    ],
  },
]

export function linkMatchesPath(link, path) {
  const current = String(path || '')
  const excluded = link.exclude || []
  if (excluded.some((prefix) => current === prefix || current.startsWith(`${prefix}/`))) return false
  if (link.exact) return current === link.to
  const prefixes = link.match || [link.to]
  return prefixes.some((prefix) => current === prefix || current.startsWith(`${prefix}/`))
}

export function visibleAreaLinks(area, user) {
  return (area?.links || []).filter((link) => linkAllowed(link, user))
}

export function linkAllowed(link, user) {
  if (Array.isArray(link.permissionAny) && link.permissionAny.length) {
    return link.permissionAny.some((permission) => can(user, permission))
  }
  return can(user, link.permission)
}

export function gestionHomePath(user) {
  const home = visibleGestionAreas(user)[0]?.home
  if (home) return home
  if (can(user, 'users.manage')) return '/utilisateurs'
  if (can(user, 'settings.manage')) return '/parametres'
  if (can(user, 'audit.read')) return '/journal'
  return '/espace-membre'
}

export function toolbarLinksForArea(area) {
  return (area?.links || []).filter((link) => link.toolbar !== false)
}

export function visibleGestionAreas(user, { pendingMembers = 0 } = {}) {
  return GESTION_AREAS.map((area) => {
    const links = visibleAreaLinks(area, user)
    if (!links.length) return null
    return { ...area, links, home: links[0].to, pendingMembers: Number(pendingMembers) || 0 }
  }).filter(Boolean)
}

export function gestionAreaForPath(path, user) {
  const areas = visibleGestionAreas(user)
  return areas.find((area) => area.links.some((link) => linkMatchesPath(link, path))) || null
}

export function canAccessGestion(user) {
  if (visibleGestionAreas(user).length > 0) return true
  return can(user, 'users.manage') || can(user, 'settings.manage') || can(user, 'audit.read')
}

export const GESTION_HOME_SHORTCUTS = [
  {
    id: 'infos',
    title: 'Information du cercle',
    icon: 'mdi-book-open-page-variant-outline',
    to: '/infos',
    permission: 'content.read',
    staffPermissions: ['content.read', 'content.write'],
  },
  {
    id: 'membres',
    title: 'Membres',
    icon: 'mdi-account-group-outline',
    to: '/membres',
    permission: 'people.read',
    staffPermissions: ['people.read', 'people.write'],
  },
  {
    id: 'calendrier',
    title: 'Calendrier du cercle',
    icon: 'mdi-calendar-month-outline',
    to: '/calendrier',
    permissionAny: ['agenda.read', 'agenda.write', 'agenda.libre'],
    staffPermissions: ['agenda.read', 'agenda.write', 'agenda.libre'],
  },
  {
    id: 'inventaire',
    title: 'Inventaire',
    icon: 'mdi-hanger',
    to: '/inventaire',
    permission: 'items.read',
    staffPermissions: [
      'items.read',
      'items.create',
      'items.update',
      'items.delete',
      'loans.read',
      'loans.write',
      'loans.manage',
    ],
  },
  {
    id: 'parametres',
    title: 'Paramètres',
    icon: 'mdi-cog-outline',
    to: '/parametres',
    permissionAny: ['settings.manage', 'users.manage', 'audit.read'],
  },
]

export const GESTION_STAFF_READ_PERMISSIONS = [
  ...new Set(GESTION_HOME_SHORTCUTS.flatMap((item) => item.staffPermissions || [])),
]

function domainPermissions(item) {
  if (Array.isArray(item.staffPermissions) && item.staffPermissions.length) return item.staffPermissions
  if (Array.isArray(item.permissionAny) && item.permissionAny.length) return item.permissionAny
  return item.permission ? [item.permission] : []
}

export function userGestionDomainIds(user) {
  return GESTION_HOME_SHORTCUTS.filter((item) => item.staffPermissions)
    .filter((item) => domainPermissions(item).some((permission) => can(user, permission)))
    .map((item) => item.id)
}

export function staffByGestionDomain(users = []) {
  const staff = users
    .filter((user) => user && !isDisabledUser(user) && !isPendingPlacement(user))
    .map((user) => ({
      id: user.id,
      nom: String(user.nom || '').trim() || 'Sans nom',
      role: user.role || '',
      domains: userGestionDomainIds(user),
    }))
    .filter((user) => user.domains.length)
    .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))

  return GESTION_HOME_SHORTCUTS.filter((item) => item.staffPermissions).map((item) => ({
    id: item.id,
    title: item.title,
    icon: item.icon,
    people: staff.filter((user) => user.domains.includes(item.id)),
  }))
}

export function staffRoleGroups(people = []) {
  const byRole = new Map()
  for (const person of people) {
    const role = String(person?.role || '')
    if (!byRole.has(role)) byRole.set(role, [])
    byRole.get(role).push(person)
  }
  const known = ROLES.filter((role) => byRole.has(role.id)).map((role) => ({
    id: role.id,
    label: role.label,
    people: byRole.get(role.id),
  }))
  const extra = [...byRole.keys()]
    .filter((id) => id && !ROLES.some((role) => role.id === id))
    .sort((a, b) => a.localeCompare(b, 'fr'))
    .map((id) => ({
      id,
      label: id,
      people: byRole.get(id),
    }))
  const unlabeled = byRole.get('')
    ? [{ id: 'sans-profil', label: 'Sans profil', people: byRole.get('') }]
    : []
  return [...known, ...extra, ...unlabeled]
}

function roleStem(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/atrice$|ateur$|euse$|eur$|ure$|e$/, '')
}

function looksLikeRoleTitle(nom, label) {
  const name = String(nom || '').trim().toLowerCase()
  const title = String(label || '').trim().toLowerCase()
  if (!name || !title) return false
  if (name === title) return true
  const nameStem = roleStem(name)
  const titleStem = roleStem(title)
  return Boolean(nameStem && nameStem === titleStem && nameStem.length >= 4)
}

export function visibleRoleNames(roleGroup) {
  return (roleGroup?.people || []).filter((person) => !looksLikeRoleTitle(person.nom, roleGroup.label))
}

const SHORTCUT_AREA_IDS = {
  infos: 'infos',
  membres: 'membres',
  calendrier: 'calendrier',
  inventaire: 'costume',
  parametres: 'parametres',
}

export function gestionHomeShortcuts(user, { pendingMembers = 0 } = {}) {
  return GESTION_HOME_SHORTCUTS.filter((item) => linkAllowed(item, user)).map((item) => {
    const area = GESTION_AREAS.find((entry) => entry.id === (SHORTCUT_AREA_IDS[item.id] || item.id))
    const home = area ? visibleAreaLinks(area, user)[0]?.to : item.to
    if (item.id !== 'membres') return { ...item, to: home || item.to, badge: '' }
    const count = Number(pendingMembers) || 0
    return {
      ...item,
      to: home || item.to,
      badge: count > 0 ? String(count) : '',
    }
  })
}
