import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  displayEventWhen,
  eventDateBadge,
  dayEventMarkers,
  eventDayCount,
  eventEndDay,
  eventsInMonth,
  eventsOnDay,
  eventSpanDays,
  eventTimeLabel,
  groupEventsByDay,
  groupEventsByMonth,
  isAgendaView,
  isMultiDayEvent,
  listGroupsByDay,
  monthCells,
  periodLabel,
  shiftPeriod,
  startOfWeek,
  toLocalDay,
  weekDays,
  yearMonths,
} from './calendarViews.js'

describe('eventDateBadge', () => {
  it('expose le jour façon Spond', () => {
    const badge = eventDateBadge({ debut: '2026-10-08T12:00:00.000Z' })
    assert.ok(badge.day)
    assert.ok(badge.weekday)
    assert.ok(badge.month)
  })
})

describe('toLocalDay', () => {
  it('garde une date calendaire et lit un ISO', () => {
    assert.equal(toLocalDay('2026-04-14'), '2026-04-14')
    assert.equal(toLocalDay('2026-04-14T18:00:00.000Z').length, 10)
  })
})

describe('semaine', () => {
  it('commence le lundi', () => {
    assert.equal(startOfWeek('2026-08-26'), '2026-08-24')
    assert.deepEqual(weekDays('2026-08-26')[0], '2026-08-24')
    assert.deepEqual(weekDays('2026-08-26')[6], '2026-08-30')
  })
})

describe('mois et année', () => {
  it('produit une grille de 42 jours', () => {
    const cells = monthCells(2026, 4)
    assert.equal(cells.length, 42)
    assert.ok(cells.some((cell) => cell.iso === '2026-04-01' && cell.inMonth))
    assert.ok(cells[0].iso <= '2026-04-01')
  })

  it('produit 12 mois', () => {
    assert.equal(yearMonths(2026).length, 12)
    assert.equal(yearMonths(2026)[3].label, 'Avril')
  })
})

describe('événements', () => {
  const events = [
    { id: 'a', titre: 'Sortie', debut: '2026-04-14T18:00:00.000Z' },
    { id: 'b', titre: 'Rep', debut: '2026-04-14T16:00:00.000Z' },
    { id: 'c', titre: 'Mai', debut: '2026-05-02T10:00:00.000Z' },
  ]

  it('regroupe par jour en triant l’heure', () => {
    const byDay = groupEventsByDay(events)
    const day = toLocalDay('2026-04-14T18:00:00.000Z')
    assert.equal(eventsOnDay(byDay, day).length, 2)
    assert.equal(eventsOnDay(byDay, day)[0].id, 'b')
    assert.equal(eventsOnDay(byDay, day)[1].id, 'a')
  })

  it('garde deux événements distincts le même jour dans la liste', () => {
    const groups = listGroupsByDay(events)
    const sameDay = groups.find((group) => group.events.length === 2)
    assert.ok(sameDay)
    assert.deepEqual(
      sameDay.events.map((event) => event.id),
      ['b', 'a'],
    )
  })

  it('classe les jours du plus récent au plus ancien', () => {
    const groups = listGroupsByDay(events)
    assert.equal(groups[0].events[0].id, 'c')
    assert.equal(listGroupsByDay(events, { newestFirst: false })[0].events.length, 2)
  })

  it('regroupe la liste par mois', () => {
    const groups = groupEventsByMonth(events)
    assert.equal(groups.length, 2)
    assert.match(groups[0].label, /Avril 2026/)
    assert.equal(groups[1].events[0].id, 'c')
  })

  it('numérote les puces d’un jour et garde le surplus', () => {
    const day = toLocalDay('2026-04-14T18:00:00.000Z')
    const list = eventsOnDay(groupEventsByDay(events), day)
    const packed = dayEventMarkers(list, 1)
    assert.equal(packed.total, 2)
    assert.equal(packed.markers[0].n, 1)
    assert.equal(packed.markers[0].event.id, 'b')
    assert.equal(packed.extra, 1)
    assert.deepEqual(
      dayEventMarkers(list).markers.map((marker) => marker.n),
      [1, 2],
    )
  })
})

describe('navigation', () => {
  it('décale semaine, mois et année', () => {
    assert.equal(shiftPeriod('semaine', '2026-08-24', 1), '2026-08-31')
    assert.equal(shiftPeriod('mois', '2026-08-15', 1), '2026-09-01')
    assert.equal(shiftPeriod('annee', '2026-08-15', -1).startsWith('2025-'), true)
    assert.match(periodLabel('mois', '2026-04-14'), /Avril 2026/)
    assert.equal(periodLabel('annee', '2026-04-14'), '2026')
    assert.match(periodLabel('semaine', '2026-08-26'), /24/)
    assert.equal(periodLabel('liste', '2026-04-14'), 'Tous les événements')
    assert.equal(shiftPeriod('liste', '2026-08-15', 1), '2026-08-15')
    assert.equal(isAgendaView('mois'), true)
    assert.equal(isAgendaView('jour'), false)
  })
})

describe('filtre mois', () => {
  it('ne garde que le mois courant', () => {
    const events = [
      { id: 'a', debut: '2026-04-02T10:00:00.000Z' },
      { id: 'b', debut: '2026-05-02T10:00:00.000Z' },
    ]
    assert.deepEqual(
      eventsInMonth(events, '2026-04-14').map((event) => event.id),
      ['a'],
    )
  })

  it('garde un événement commencé le mois précédent s’il déborde', () => {
    const events = [
      {
        id: 'span',
        debut: new Date(2026, 7, 31, 18, 0).toISOString(),
        fin: new Date(2026, 8, 2, 16, 0).toISOString(),
      },
    ]
    assert.deepEqual(
      eventsInMonth(events, '2026-09-01').map((event) => event.id),
      ['span'],
    )
  })
})

describe('événements sur plusieurs jours', () => {
  const weekend = {
    id: 'w',
    titre: 'Week-end Gwennyn',
    debut: new Date(2026, 8, 11, 18, 0).toISOString(),
    fin: new Date(2026, 8, 13, 16, 0).toISOString(),
  }

  it('compte les jours inclus du vendredi au dimanche', () => {
    assert.equal(isMultiDayEvent(weekend), true)
    assert.equal(eventDayCount(weekend), 3)
    assert.deepEqual(eventSpanDays(weekend), ['2026-09-11', '2026-09-12', '2026-09-13'])
    assert.equal(eventEndDay(weekend), '2026-09-13')
  })

  it('traite minuit le lendemain comme fin exclusive', () => {
    const untilMidnight = {
      debut: new Date(2026, 8, 11, 18, 0).toISOString(),
      fin: new Date(2026, 8, 14, 0, 0, 0).toISOString(),
    }
    assert.deepEqual(eventSpanDays(untilMidnight), ['2026-09-11', '2026-09-12', '2026-09-13'])
  })

  it('garde un fest-noz qui se termine à 1 h sur le jour de début', () => {
    const fest = {
      id: 'fest',
      titre: 'Fest-noz',
      debut: new Date(2026, 0, 16, 21, 0).toISOString(),
      fin: new Date(2026, 0, 17, 1, 0).toISOString(),
    }
    assert.equal(isMultiDayEvent(fest), false)
    assert.equal(eventEndDay(fest), '2026-01-16')
    assert.deepEqual(eventSpanDays(fest), ['2026-01-16'])
    const byDay = groupEventsByDay([fest], { span: true })
    assert.equal(eventsOnDay(byDay, '2026-01-16').length, 1)
    assert.equal(eventsOnDay(byDay, '2026-01-17').length, 0)
    assert.match(eventTimeLabel(fest), /21:00/)
    assert.match(eventTimeLabel(fest), /01:00/)
    assert.equal(eventDateBadge(fest).multi, false)
    assert.match(displayEventWhen(fest), /vendredi|samedi|dimanche/i)
    assert.ok(!/Du /.test(displayEventWhen(fest)))
  })

  it('ne retire que la fin de nuit d’un week-end, pas les vrais jours suivants', () => {
    const weekendUntilDawn = {
      debut: new Date(2026, 8, 11, 18, 0).toISOString(),
      fin: new Date(2026, 8, 13, 1, 0).toISOString(),
    }
    assert.deepEqual(eventSpanDays(weekendUntilDawn), ['2026-09-11', '2026-09-12'])
    const untilAfternoon = {
      debut: new Date(2026, 8, 11, 18, 0).toISOString(),
      fin: new Date(2026, 8, 13, 16, 0).toISOString(),
    }
    assert.deepEqual(eventSpanDays(untilAfternoon), ['2026-09-11', '2026-09-12', '2026-09-13'])
  })

  it('affiche l’événement chaque jour du calendrier, une seule fois en liste', () => {
    const byDay = groupEventsByDay([weekend], { span: true })
    assert.equal(eventsOnDay(byDay, '2026-09-11').length, 1)
    assert.equal(eventsOnDay(byDay, '2026-09-12').length, 1)
    assert.equal(eventsOnDay(byDay, '2026-09-13').length, 1)
    const list = listGroupsByDay([weekend], { newestFirst: false })
    assert.equal(list.length, 1)
    assert.equal(list[0].day, '2026-09-11')
  })

  it('étiquette le premier jour, la suite et la fin', () => {
    assert.match(eventTimeLabel(weekend), /3 j\./)
    assert.equal(eventTimeLabel(weekend, '2026-09-12'), 'suite')
    assert.equal(eventTimeLabel(weekend, '2026-09-13'), '16:00')
    const badge = eventDateBadge(weekend)
    assert.equal(badge.multi, true)
    assert.equal(badge.day, '11–13')
    assert.match(displayEventWhen(weekend), /Du vendredi/)
    assert.match(displayEventWhen(weekend), /dimanche/)
  })
})
