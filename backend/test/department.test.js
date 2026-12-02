import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { departmentView } from '../src/domain/koi/model.js'
import { departmentTurtle } from '../src/domain/koi/export.js'
import { InputError } from '../src/domain/profile.js'

const processOf = (view, id) => view.processes.find((p) => p.id === id)
const verdict = (p, id) => p.checks.find((c) => c.id === id).status

test('The same person has two independent practice appointments and three kinds of object', () => {
  const view = departmentView()
  const linked = view.processes.filter((p) =>
    p.links.some((l) => l.person === 'palchunov')
  )
  assert.deepEqual(
    new Set(linked.map((p) => p.module)),
    new Set(['course', 'practice', 'thesis'])
  )
  const practice = processOf(view, 'practice2018')
  assert.deepEqual(
    practice.links.map((l) => [l.person, l.organization]),
    [
      ['palchunov', 'nsu'],
      ['palchunov', 'sobolev']
    ]
  )
  for (const [person, expected] of [
    [null, 'unknown'],
    ['absent', 'fail'],
    ['rylov', 'pass']
  ]) {
    const changed = processOf(
      departmentView({
        practice2018: { positions: { hostSupervisor: person } }
      }),
      'practice2018'
    )
    assert.equal(verdict(changed, 'П1.1'), 'pass')
    assert.equal(verdict(changed, 'П1.2'), expected)
  }
})

test('Evidence of authorship or lecturing does not identify the teacher of a specific group', () => {
  const view = departmentView()
  assert.equal(verdict(processOf(view, 'logic'), 'Д1'), 'unknown')
  const course = processOf(view, 'programmingLogic')
  assert.equal(
    course.links.find((l) => l.role === 'lecturer').person,
    'yakhyaeva'
  )
  assert.equal(verdict(course, 'Д1'), 'unknown')
  assert.equal(
    verdict(
      processOf(
        departmentView({ logic: { positions: { teacher: 'rylov' } } }),
        'logic'
      ),
      'Д1'
    ),
    'unknown'
  )
  assert.equal(
    verdict(
      processOf(
        departmentView({
          logic: {
            positions: { teacher: 'rylov' },
            values: { group: 'Учебная группа' }
          }
        }),
        'logic'
      ),
      'Д1'
    ),
    'pass'
  )
})

test('Deadlines and existence of documents give independent conclusions and preserve provenance', () => {
  const base = departmentView()
  const original = processOf(base, 'thesis2022')
  assert.equal(verdict(original, 'В2'), 'unknown')
  assert.equal(verdict(original, 'В3'), 'pass')
  for (const [submitted, expected] of [
    ['2022-05-20', 'pass'],
    ['2022-05-21', 'fail']
  ]) {
    const view = departmentView({
      thesis2022: { values: { submitted, document: 'не приложен' } }
    })
    const p = processOf(view, 'thesis2022')
    assert.equal(verdict(p, 'В2'), expected)
    assert.equal(verdict(p, 'В3'), 'fail')
    const ttl = departmentTurtle(view)
    assert.match(
      ttl,
      /rdf:predicate :thesisSubmittedOn[^\n]+dct:source k:scenario/
    )
    assert.match(
      ttl,
      /rdf:predicate :thesisDueOn[^\n]+dct:source k:thesis2022_source/
    )
    assert.match(ttl, /k:thesis2022 :thesisTextExplicitlyMissing true/)
  }
  assert.equal(
    departmentTurtle(base),
    readFileSync(new URL('../../model/koi.ttl', import.meta.url), 'utf8')
  )
  assert.deepEqual(departmentView(), base)
})

test('Reject unknown actors, roles, objects and invalid dates', () => {
  for (const bad of [
    { java: { positions: { teacher: 'unknown-id' } } },
    { java: { positions: { hostSupervisor: 'palchunov' } } },
    { ghost: {} },
    { thesis2022: { values: { due: '2022-02-30' } } }
  ])
    assert.throws(() => departmentView(bad), InputError)
})

test('Every imported timetable entry has two sources, a known teacher and an identified group', () => {
  const view = departmentView()
  for (const entry of view.processes.filter(p => p.type === 'CourseOffering')) {
    assert.ok(entry.links.some(link => Object.hasOwn(view.people, link.person)))
    assert.ok(entry.source.url.startsWith('https://table.nsu.ru/teacher/'))
    assert.equal(decodeURI(entry.source.corroboration.url), 'https://table.nsu.ru/group/' + entry.facts.group)
    assert.equal(entry.checks.find(c => c.id === 'Д1').status, 'pass')
  }
  const related = view.processes.filter(p => p.links.some(l => l.person === 'tregubov'))
  assert.ok(related.some(p => p.facts.group === '25211' && p.facts.lesson === 'лабораторное занятие'))
  assert.equal(related.find(p => p.id === 'cloudService').checks[0].status, 'unknown')
})

test('The 2025 thesis distinguishes supervision, co-supervision and the chair on the cover', () => {
  const p = processOf(departmentView(), 'thesisNazarov2025')
  assert.equal(p.author, 'Назаров Антон Константинович')
  assert.deepEqual(p.links.map(l => [l.role, l.person, l.organization]), [
    ['thesisSupervisor', 'kogabaev', 'dmim'],
    ['thesisCoSupervisor', 'naydanov', 'koi'],
    ['chair', 'palchunov', 'koi']
  ])
  assert.equal(p.facts.due, '2025-05-20')
  assert.deepEqual(p.checks.map(c => c.status), ['pass', 'unknown', 'pass'])
  const ttl = departmentTurtle(departmentView())
  assert.ok(ttl.includes('dct:identifier <' + p.source.identifier + '>'))
})
