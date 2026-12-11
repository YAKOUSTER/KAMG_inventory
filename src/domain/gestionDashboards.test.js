import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { calendrierDashboard, infosDashboard, membresDashboard } from './gestionDashboards.js'

describe('tableaux de bord par domaine', () => {
  it('compte les contenus publiés et les brouillons', () => {
    const dash = infosDashboard([
      { id: '1', titre: 'Actu', publie: true, updatedAt: '2026-12-02' },
      { id: '2', titre: 'Brouillon', publie: false, updatedAt: '2026-12-03' },
    ])
    assert.equal(dash.cards.find((card) => card.label === 'Contenus')?.value, 2)
    assert.equal(dash.cards.find((card) => card.label === 'Brouillon')?.value, 1)
    assert.equal(dash.drafts[0].id, '2')
    assert.equal(dash.recent[0].id, '2')
  })

  it('met les inscriptions à ranger en tête du tableau membres', () => {
    const dash = membresDashboard(
      [{ id: 'p1', prenom: 'Léa', nom: 'A', updatedAt: '2026-12-01' }],
      { pendingMembers: 2 },
    )
    assert.equal(dash.cards[0].to, '/a-ranger')
    assert.equal(dash.cards[0].value, 2)
    assert.equal(dash.recent[0].nom, 'Léa A')
  })

  it('liste les événements à venir du calendrier', () => {
    const dash = calendrierDashboard(
      [
        { id: 'past', titre: 'Hier', debut: '2020-01-01T10:00:00.000Z', publie: true, type: 'sortie' },
        { id: 'next', titre: 'Bal', debut: '2099-06-01T18:00:00.000Z', publie: true, type: 'sortie' },
        { id: 'draft', titre: 'Caché', debut: '2099-07-01T18:00:00.000Z', publie: false, type: 'repetition' },
      ],
      new Date('2026-12-11T12:00:00.000Z'),
    )
    assert.equal(dash.cards.find((card) => card.label === 'À venir')?.value, 1)
    assert.equal(dash.upcoming[0].id, 'next')
    assert.equal(dash.unpublished[0].id, 'draft')
  })
})
