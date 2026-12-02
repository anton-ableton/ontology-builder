// Each displayed edge represents one role or fact of a particular process.
export function departmentElements(model, person) {
  const nodes = new Map()
  const edges = new Map()
  const processes = model.processes.filter(p =>
    !person || p.links.some(link => link.person === person)
  )
  function node(kind, key, label, detail = label) {
    const id = kind + ':' + key
    nodes.set(id, { data: { id, kind, key, label, detail } })
    return id
  }
  function edge(source, target, label) {
    const id = JSON.stringify([source, target, label])
    edges.set(id, { data: { id, source, target, label } })
  }
  for (const p of processes) {
    const id = node('process', p.id, p.facts.discipline || p.title, p.title)
    for (const link of p.links) {
      if (!Object.hasOwn(model.people, link.person) || (person && person !== link.person)) continue
      const who = node('person', link.person, model.people[link.person])
      const role = model.roles[link.role] + (link.edited ? ' · сценарий' : '')
      edge(who, id, role)
    }
    if (p.facts.group) {
      const group = node('group', p.facts.group, 'Группа ' + p.facts.group)
      edge(id, group, (p.facts.lesson || 'учебная группа') +
        (p.editedFields.includes('group') ? ' · сценарий' : ''))
    }
    for (const doc of [p.source, p.source.corroboration].filter(Boolean)) {
      const source = node('doc', doc.url, doc.label)
      edge(id, source, 'источник')
    }
  }
  return { elements: [...nodes.values(), ...edges.values()], processCount: processes.length }
}
