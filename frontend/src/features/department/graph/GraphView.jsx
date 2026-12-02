import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import cytoscape from 'cytoscape'
import { departmentElements } from './elements'
import GraphIndex from './GraphIndex'
import { style } from './style'

function arrange(cy, compact) {
  if (!compact) {
    cy.elements().addClass('overview')
    cy.layout({ name: 'cose', animate: false, numIter: 800, nodeRepulsion: () => 4300 }).run()
    return
  }
  const processes = cy.nodes('[kind="process"]')
  cy.nodes('[kind="person"]').forEach((n, i) => n.position({ x: 0, y: 110 * i }))
  const placed = new Set()
  let previous = -Infinity
  processes.forEach((n, i) => {
    const y = (i - (processes.length - 1) / 2) * 215
    n.position({ x: 395, y })
    const targets = n.outgoers('node').filter(other => !placed.has(other.id()))
    targets.forEach((other, j) => {
      previous = Math.max(previous + 82, y + (j - (targets.length - 1) / 2) * 86)
      other.position({ x: 814, y: previous })
      placed.add(other.id())
    })
  })
}

export default function GraphView({ model, person, onTeacher, onProcess }) {
  const plot = useRef(null)
  const canvas = useRef(null)
  const [selection, setSelected] = useState(null)
  const { elements, processCount } = useMemo(() => departmentElements(model, person), [model, person])
  // A selection belongs to the graph in which it was made.
  const selected = selection?.elements === elements ? selection.node : null
  const dense = processCount > 3
  const nodes = useMemo(() => elements.filter(e => e.data.kind).map(e => e.data)
    .sort((a, b) => a.detail.localeCompare(b.detail, 'ru')), [elements])

  const focus = useCallback((cy, node) => {
    cy.elements().removeClass('muted focus')
    if (node && dense) {
      const neighborhood = node.closedNeighborhood()
      cy.elements().difference(neighborhood).addClass('muted')
    }
    node?.addClass('focus')
    if (!node) return setSelected(null)
    const connections = dense ? node.connectedEdges().map(edge => {
      const other = edge.source().id() === node.id() ? edge.target() : edge.source()
      return { id: edge.id(), role: edge.data('label'), target: other.data() }
    }).sort((a, b) => a.target.detail.localeCompare(b.target.detail, 'ru')) : []
    setSelected({ elements, node: { ...node.data(), connections } })
  }, [dense, elements])
  useEffect(() => {
    if (!processCount) return
    const cy = cytoscape({ container: plot.current, style, autounselectify: true })
    canvas.current = cy
    cy.startBatch()
    cy.add(elements)
    arrange(cy, processCount <= 3)
    cy.endBatch()
    cy.fit(cy.elements(), 32)
    cy.on('tap', 'node', event => focus(cy, event.target))
    cy.on('tap', event => { if (event.target === cy) focus(cy, null) })
    const observer = new ResizeObserver(() => cy.resize())
    observer.observe(plot.current)
    return () => { observer.disconnect(); cy.destroy(); canvas.current = null }
  }, [elements, processCount, focus])
  return (
    <section className="panel koi-graph">
      <div className="graph-controls">
        <h3>{person ? 'Связи преподавателя' : 'Общая карта КОИ'}</h3>
        {person && <label>Преподаватель
          <select value={person} onChange={e => onTeacher(e.target.value)}>
            {Object.entries(model.people).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>}
        <button onClick={() => { if (canvas.current) { focus(canvas.current, null); canvas.current.fit(undefined, 32) } }}>Вписать карту</button>
      </div>
      <p>Учебные объекты: {processCount}</p>
      {processCount > 0 ? <>
        {dense && <div className="graph-legend" aria-label="Типы узлов">
          <span className="person">Преподаватель</span><span className="process">Учебный объект</span>
          <span className="group">Группа</span><span className="doc">Источник</span>
        </div>}
        <div className={dense ? 'graph-overview' : ''}>
          <div className="graph-canvas" ref={plot} aria-label="Граф связей КОИ" />
          {dense && <GraphIndex nodes={nodes} active={selected?.id}
            onFocus={id => focus(canvas.current, canvas.current.getElementById(id))} />}
        </div>
      </> : <p>Связей в выборке нет.</p>}
      <div className="graph-details" aria-live="polite">
        {selected ? <>
          <strong>{selected.detail}</strong>
          {selected.kind === 'doc' && <a href={selected.key} target="_blank" rel="noreferrer">Открыть источник ↗</a>}
          {selected.kind === 'person' && !person && <button onClick={() => onTeacher(selected.key)}>Показать связи преподавателя</button>}
          {selected.kind === 'process' && <button onClick={() => onProcess(selected.key)}>Открыть карточку процесса</button>}
        </> : 'Выберите узел, чтобы посмотреть его сведения.'}
      </div>
      {selected?.connections.length > 0 && <details open key={selected.id} className="graph-connections">
        <summary>Связи выбранного узла ({selected.connections.length})</summary>
        <ul>{selected.connections.map(({ id, role, target }) => <li key={id}>
          <span>{role}</span>
          <button onClick={() => focus(canvas.current, canvas.current.getElementById(target.id))}>
            {target.detail}
          </button>
        </li>)}</ul>
      </details>}
    </section>
  )
}
