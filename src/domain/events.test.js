import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { applyEventOverlay, assertCanMutateEvent, canMutateEvent, eventIsPast, normalizeEvent, upcomingEvents, pastEvents, publicEventSummary } from './events.js'
import { eventIsHorsCercle } from './eventKinds.js'

describe('normalizeEvent', () => {
  it('normalise un événement publié', () => {
    const event = normalizeEvent(
      {
        type: 'sortie',
        titre: 'Festival de Lorient',
        debut: '2026-08-10T14:00:00',
        fin: '2026-08-10T18:00:00',
        lieu: 'Scène principale',
        description: 'Défilé',
      },
      { id: 'evt-1' },
    )
    assert.equal(event.type, 'sortie')
    assert.equal(event.publie, true)
    assert.equal(event.inscriptionsOuvertes, true)
    assert.deepEqual(event.kinds, [])
    assert.equal(event.titre, 'Festival de Lorient')
    assert.ok(event.debut.endsWith('Z') || event.debut.includes('T'))
    assert.equal(event.sequence, 0)
    assert.ok(event.updatedAt)
    assert.ok(event.createdAt)
  })

  it('préfixe le titre seulement si les types sont explicites', () => {
    const event = normalizeEvent(
      {
        kinds: ['sortie'],
        titre: 'Festival de Lorient',
        debut: '2026-08-10T14:00:00',
        sortie: { format: 'defile', transport: 'car' },
      },
      { id: 'evt-sortie' },
    )
    assert.equal(event.titre, '[SORTIE] Festival de Lorient')
    assert.deepEqual(event.kinds, ['sortie'])
    assert.equal(event.sortie.format, 'defile')
    assert.equal(event.sortie.transport, 'car')
  })

  it('conserve les groupes concernés explicites sur une sortie', () => {
    const event = normalizeEvent(
      {
        kinds: ['sortie'],
        groupes: ['ado', 'tremplin'],
        titre: 'Festival',
        debut: '2026-08-10T14:00:00',
      },
      { id: 'evt-groupes' },
    )
    assert.deepEqual(event.groupes, ['ado', 'tremplin'])
  })

  it('ne réécrit pas un titre Google inféré', () => {
    const event = normalizeEvent(
      {
        source: 'google',
        type: 'repetition',
        titre: 'Répétition Ado+Tremplin #4',
        debut: '2026-08-10T14:00:00',
      },
      { id: 'google-rep' },
    )
    assert.equal(event.titre, 'Répétition Ado+Tremplin #4')
    assert.deepEqual(event.kinds, [])
  })

  it('ouvre les inscriptions par défaut seulement pour les sorties', () => {
    const repetition = normalizeEvent(
      { type: 'repetition', titre: 'Rep', debut: '2026-08-10T14:00:00' },
      { id: 'evt-rep' },
    )
    assert.equal(repetition.inscriptionsOuvertes, false)
  })

  it('conserve sequence et updatedAt déjà enregistrés', () => {
    const event = normalizeEvent(
      {
        type: 'sortie',
        titre: 'Festival',
        debut: '2026-08-10T14:00:00',
        sequence: 4,
        createdAt: '2026-08-01T10:00:00.000Z',
        updatedAt: '2026-08-02T10:00:00.000Z',
      },
      { id: 'evt-seq' },
    )
    assert.equal(event.sequence, 4)
    assert.equal(event.createdAt, '2026-08-01T10:00:00.000Z')
    assert.equal(event.updatedAt, '2026-08-02T10:00:00.000Z')
  })

  it('exige un titre', () => {
    assert.throws(
      () => normalizeEvent({ debut: '2026-08-10T14:00:00' }, { id: 'evt-1' }),
      /titre/i,
    )
  })

  it('refuse une date de début illisible', () => {
    assert.throws(
      () =>
        normalizeEvent(
          { titre: 'Cassé', debut: '110920-09-11T14:06', kinds: ['stage'] },
          { id: 'evt-bad' },
        ),
      /début/i,
    )
  })
})

describe('applyEventOverlay', () => {
  it('permet d’annoter un événement Google sans perdre la source', () => {
    const event = normalizeEvent(
      {
        source: 'google',
        type: 'autre',
        titre: 'Fest-noz',
        debut: '2026-08-10T14:00:00',
        publie: true,
      },
      { id: 'google-1' },
    )
    const overlaid = applyEventOverlay(event, {
      type: 'sortie',
      titre: 'Fest-noz KAMG',
      inscriptionsOuvertes: true,
    })
    assert.equal(overlaid.source, 'google')
    assert.equal(overlaid.type, 'sortie')
    assert.equal(overlaid.titre, 'Fest-noz KAMG')
    assert.equal(overlaid.inscriptionsOuvertes, true)
    const withGroups = applyEventOverlay(event, { groupes: ['ado'] })
    assert.deepEqual(withGroups.groupes, ['ado'])
  })
})

describe('event lists', () => {
  const events = [
    { id: '1', titre: 'Past', debut: '2026-01-01T10:00:00.000Z', publie: true },
    { id: '2', titre: 'Future', debut: '2026-12-01T10:00:00.000Z', publie: true },
    { id: '3', titre: 'Draft', debut: '2026-12-02T10:00:00.000Z', publie: false },
  ]

  it('filtre les événements à venir publiés', () => {
    const list = upcomingEvents(events, new Date('2026-08-22T12:00:00.000Z'))
    assert.deepEqual(list.map((event) => event.id), ['2'])
  })

  it('garde un événement commencé hier s’il n’est pas encore terminé', () => {
    const now = new Date(2026, 8, 12, 12, 0)
    const list = upcomingEvents(
      [
        {
          id: 'stage',
          titre: 'Stage',
          debut: new Date(2026, 8, 11, 9, 0).toISOString(),
          fin: new Date(2026, 8, 13, 18, 0).toISOString(),
          publie: true,
        },
        {
          id: 'done',
          titre: 'Fini',
          debut: new Date(2026, 8, 10, 9, 0).toISOString(),
          fin: new Date(2026, 8, 11, 18, 0).toISOString(),
          publie: true,
        },
      ],
      now,
    )
    assert.deepEqual(list.map((event) => event.id), ['stage'])
  })

  it('produit un résumé public sans description trop longue', () => {
    const summary = publicEventSummary(
      {
        id: '2',
        type: 'sortie',
        titre: 'Future',
        debut: '2026-12-01T10:00:00.000Z',
        description: 'x'.repeat(500),
      },
      { includeDescription: true },
    )
    assert.equal(summary.description.length, 400)
    assert.equal(summary.inscriptionsOuvertes, true)
    assert.ok(Array.isArray(summary.kinds))
    assert.equal(summary.kinds.includes('sortie'), true)
  })

  it('marque un fest-noz comme libre hors cercle', () => {
    const event = normalizeEvent(
      {
        kinds: ['fest_noz'],
        titre: 'Fest-noz Plouzané',
        debut: '2026-09-12T21:00:00',
      },
      { id: 'fest-1' },
    )
    assert.equal(event.type, 'sortie')
    assert.equal(event.horsCercle, true)
    assert.deepEqual(event.groupes, ['fest_noz'])
    assert.equal(event.inscriptionsOuvertes, false)
    assert.equal(eventIsHorsCercle(event), true)
    assert.equal(publicEventSummary(event).horsCercle, true)
  })

  it('filtre les événements passés publiés', () => {
    const list = pastEvents(events, new Date('2026-08-22T12:00:00.000Z'))
    assert.deepEqual(list.map((event) => event.id), ['1'])
  })

  it('repère un événement déjà terminé', () => {
    const now = new Date('2026-08-22T12:00:00.000Z')
    assert.equal(eventIsPast({ debut: '2026-08-21T18:00:00.000Z', fin: '2026-08-21T20:00:00.000Z' }, now), true)
    assert.equal(eventIsPast({ debut: '2026-08-22T18:00:00.000Z', fin: '2026-08-22T20:00:00.000Z' }, now), false)
    assert.equal(eventIsPast({ debut: '2026-08-22T10:00:00.000Z', fin: '2026-08-22T11:00:00.000Z' }, now), true)
  })
})

describe('assertCanMutateEvent', () => {
  const officiel = { horsCercle: false, kinds: ['repetition_ado'], titre: 'Répétition' }
  const hors = { horsCercle: true, kinds: ['fest_noz'], titre: 'Fest-noz' }
  const write = { role: 'gestion' }
  const libre = { role: 'membre', custom: true, permissions: ['agenda.libre'] }

  it('laisse agenda.write tout modifier', () => {
    assert.doesNotThrow(() => assertCanMutateEvent(write, officiel))
    assert.doesNotThrow(() => assertCanMutateEvent(write, hors))
  })

  it('autorise agenda.libre seulement hors cercle', () => {
    assert.doesNotThrow(() => assertCanMutateEvent(libre, hors))
    assert.doesNotThrow(() => assertCanMutateEvent(libre, { kinds: ['fest_noz'], titre: 'Fest' }))
    assert.throws(() => assertCanMutateEvent(libre, officiel), /non officielles/)
    assert.equal(canMutateEvent(write, officiel), true)
    assert.equal(canMutateEvent(libre, officiel), false)
    assert.equal(canMutateEvent(libre, hors), true)
    assert.equal(canMutateEvent(null, hors), false)
  })
})
