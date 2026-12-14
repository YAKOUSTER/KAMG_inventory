import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  canAccessGestion,
  gestionAreaForPath,
  gestionHomePath,
  gestionHomeShortcuts,
  linkMatchesPath,
  gestionStaffEntries,
  staffByGestionDomain,
  staffRoleGroups,
  toolbarLinksForArea,
  userGestionDomainIds,
  visibleGestionAreas,
} from './gestionNav.js'

const admin = { role: 'admin' }
const membre = { role: 'membre', permissions: [], custom: true }
const lecteur = { role: 'lecteur' }

describe('navigation gestion', () => {
  it('regroupe costume, calendrier, membres et infos', () => {
    const areas = visibleGestionAreas(admin)
    assert.deepEqual(
      areas.map((area) => area.id),
      ['accueil', 'infos', 'membres', 'calendrier', 'costume', 'parametres'],
    )
    assert.deepEqual(
      areas.map((area) => area.fullTitle),
      [
        'Accueil gestionnaire',
        'Information du cercle',
        'Membres et invités',
        'Gestion calendrier',
        'Gestion inventaire',
        'Paramètres',
      ],
    )
    assert.equal(areas.find((area) => area.id === 'accueil').home, '/')
    assert.equal(areas.find((area) => area.id === 'infos').home, '/infos')
    assert.equal(areas.find((area) => area.id === 'membres').home, '/membres')
    assert.equal(areas.find((area) => area.id === 'calendrier').home, '/calendrier')
    assert.equal(areas.find((area) => area.id === 'costume').home, '/inventaire')
    assert.equal(areas.find((area) => area.id === 'parametres').home, '/parametres')
    assert.deepEqual(
      areas.find((area) => area.id === 'costume').links.map((link) => link.title),
      ['Tableau de bord', 'Fiches', 'Emprunts', 'Panier'],
    )
    assert.deepEqual(
      toolbarLinksForArea(areas.find((area) => area.id === 'costume')).map((link) => link.title),
      ['Tableau de bord', 'Fiches', 'Emprunts'],
    )
    assert.deepEqual(
      areas.find((area) => area.id === 'membres').links.map((link) => link.title),
      ['Tableau de bord', 'Adhésions', 'Personnes', 'À ranger'],
    )
    assert.deepEqual(
      areas.find((area) => area.id === 'calendrier').links.map((link) => link.title),
      ['Tableau de bord', 'Événements', 'Présences'],
    )
    assert.deepEqual(
      areas.find((area) => area.id === 'infos').links.map((link) => link.title),
      ['Tableau de bord', 'Contenus'],
    )
    assert.equal(canAccessGestion(admin), true)
  })

  it('cache une partie si le compte n’y a pas accès', () => {
    const areas = visibleGestionAreas(lecteur)
    assert.ok(areas.some((area) => area.id === 'costume'))
    assert.ok(areas.some((area) => area.id === 'calendrier'))
    assert.ok(areas.some((area) => area.id === 'membres'))
    assert.ok(!areas.find((area) => area.id === 'membres')?.links.some((link) => link.to === '/a-ranger'))
    assert.equal(canAccessGestion(membre), false)
    assert.equal(canAccessGestion(lecteur), true)
  })

  it('montre le calendrier à un accès sorties non officielles uniquement', () => {
    const libre = { role: 'membre', custom: true, permissions: ['agenda.libre'] }
    const areas = visibleGestionAreas(libre)
    assert.deepEqual(
      areas.map((area) => area.id),
      ['calendrier'],
    )
    assert.equal(gestionHomePath(libre), '/calendrier')
    assert.equal(canAccessGestion(libre), true)
  })

  it('reconnaît la partie d’après l’URL', () => {
    assert.equal(gestionAreaForPath('/', admin)?.id, 'accueil')
    assert.equal(gestionAreaForPath('/infos', admin)?.id, 'infos')
    assert.equal(gestionAreaForPath('/membres', admin)?.id, 'membres')
    assert.equal(gestionAreaForPath('/calendrier', admin)?.id, 'calendrier')
    assert.equal(gestionAreaForPath('/parametres', admin)?.id, 'parametres')
    assert.equal(gestionAreaForPath('/utilisateurs', admin)?.id, 'parametres')
    assert.equal(gestionAreaForPath('/inventaire', admin)?.id, 'costume')
    assert.equal(gestionAreaForPath('/inventaire/fiches', admin)?.id, 'costume')
    assert.equal(gestionAreaForPath('/pieces/abc', admin)?.id, 'costume')
    assert.equal(gestionAreaForPath('/emprunts/1', admin)?.id, 'costume')
    assert.equal(gestionAreaForPath('/panier', admin)?.id, 'costume')
    assert.equal(gestionAreaForPath('/agenda/nouveau', admin)?.id, 'calendrier')
    assert.equal(gestionAreaForPath('/agenda/evt-1', admin)?.id, 'calendrier')
    assert.equal(gestionAreaForPath('/agenda/evt-1/modifier', admin)?.id, 'calendrier')
    assert.equal(gestionAreaForPath('/agenda/presences', admin)?.id, 'calendrier')
    assert.equal(linkMatchesPath({ to: '/agenda', match: ['/agenda'], exclude: ['/agenda/presences'] }, '/agenda/presences'), false)
    assert.equal(linkMatchesPath({ to: '/agenda', match: ['/agenda'], exclude: ['/agenda/presences'] }, '/agenda/nouveau'), true)
    assert.equal(gestionAreaForPath('/adhesions', admin)?.id, 'membres')
    assert.equal(gestionAreaForPath('/a-ranger', admin)?.id, 'membres')
    assert.equal(gestionAreaForPath('/contenus/nouveau', admin)?.id, 'infos')
    assert.equal(gestionAreaForPath('/journal', admin)?.id, 'parametres')
    assert.equal(linkMatchesPath({ to: '/', exact: true }, '/inventaire'), false)
    assert.equal(linkMatchesPath({ to: '/', exact: true }, '/'), true)
    assert.equal(linkMatchesPath({ to: '/inventaire', exact: true }, '/inventaire/fiches'), false)
    assert.equal(linkMatchesPath({ to: '/inventaire', exact: true }, '/inventaire'), true)
  })

  it('liste les raccourcis d’accueil dans l’ordre demandé', () => {
    assert.deepEqual(
      gestionHomeShortcuts(admin).map((item) => item.title),
      ['Information du cercle', 'Membres', 'Calendrier du cercle', 'Inventaire', 'Paramètres'],
    )
    assert.deepEqual(
      gestionHomeShortcuts(admin).map((item) => item.to),
      ['/infos', '/membres', '/calendrier', '/inventaire', '/parametres'],
    )
    assert.equal(
      gestionHomeShortcuts(admin, { pendingMembers: 2 }).find((item) => item.id === 'membres')?.to,
      '/membres',
    )
    assert.equal(
      gestionHomeShortcuts(admin, { pendingMembers: 2 }).find((item) => item.id === 'membres')?.badge,
      '2',
    )
    const libre = { role: 'membre', custom: true, permissions: ['agenda.libre'] }
    assert.deepEqual(
      gestionHomeShortcuts(libre).map((item) => item.id),
      ['calendrier'],
    )
    const comptes = { role: 'membre', custom: true, permissions: ['users.manage'] }
    assert.equal(
      gestionHomeShortcuts(comptes).find((item) => item.id === 'parametres')?.to,
      '/utilisateurs',
    )
  })

  it('ouvre l’accueil gestionnaire, pas l’inventaire, depuis Gestion', () => {
    assert.equal(gestionHomePath(admin), '/')
    assert.equal(gestionHomePath(lecteur), '/')
    assert.equal(gestionAreaForPath('/', admin)?.id, 'accueil')
    assert.notEqual(gestionAreaForPath('/', admin)?.id, 'costume')
  })

  it('regroupe les noms des comptes avec droits par domaine de gestion', () => {
    const users = [
      { id: 'a', nom: 'Anna Le Gall', role: 'admin' },
      { id: 'b', nom: 'Malo Quéré', role: 'gestion' },
      {
        id: 'c',
        nom: 'Léa Agenda',
        role: 'membre',
        custom: true,
        permissions: ['agenda.libre'],
      },
      { id: 'd', nom: 'Nora Membre', role: 'membre', permissions: [] },
      { id: 'e', nom: 'Yan Inactif', role: 'gestion', status: 'disabled' },
    ]
    assert.deepEqual(userGestionDomainIds(users[0]), [
      'infos',
      'membres',
      'calendrier',
      'inventaire',
      'parametres',
    ])
    assert.deepEqual(userGestionDomainIds(users[2]), ['calendrier'])
    const groups = staffByGestionDomain(users)
    assert.deepEqual(
      groups.map((group) => group.title),
      ['Information du cercle', 'Membres', 'Calendrier du cercle', 'Inventaire', 'Paramètres'],
    )
    assert.deepEqual(
      groups.find((group) => group.id === 'calendrier').people.map((person) => person.nom),
      ['Anna Le Gall', 'Léa Agenda', 'Malo Quéré'],
    )
    assert.deepEqual(
      groups.find((group) => group.id === 'inventaire').people.map((person) => person.nom),
      ['Anna Le Gall', 'Malo Quéré'],
    )
    assert.ok(!groups.find((group) => group.id === 'membres').people.some((person) => person.nom === 'Nora Membre'))
    assert.ok(!groups.find((group) => group.id === 'infos').people.some((person) => person.nom === 'Yan Inactif'))
    const calendrierRoles = staffRoleGroups(groups.find((group) => group.id === 'calendrier').people)
    assert.deepEqual(
      calendrierRoles.map((role) => role.label),
      ['Administrateur', 'Gestion', 'Membre'],
    )
    assert.equal(calendrierRoles[0].people[0].nom, 'Anna Le Gall')
    const withoutCustomFlag = {
      id: 'f',
      nom: 'Malo GUIARD',
      role: 'membre',
      permissions: ['agenda.write', 'agenda.read'],
    }
    assert.deepEqual(userGestionDomainIds(withoutCustomFlag), ['calendrier'])
    assert.deepEqual(
      gestionStaffEntries([...users, withoutCustomFlag]).map((person) => person.nom),
      ['Anna Le Gall', 'Léa Agenda', 'Malo GUIARD', 'Malo Quéré'],
    )
  })

  it('garde le tableau de bord Membres comme atterrissage, même avec des inscriptions en attente', () => {
    assert.equal(visibleGestionAreas(admin).find((area) => area.id === 'membres')?.home, '/membres')
    assert.equal(
      visibleGestionAreas(admin, { pendingMembers: 2 }).find((area) => area.id === 'membres')?.home,
      '/membres',
    )
    assert.equal(
      visibleGestionAreas(lecteur, { pendingMembers: 1 }).find((area) => area.id === 'membres')?.home,
      '/membres',
    )
  })
})
