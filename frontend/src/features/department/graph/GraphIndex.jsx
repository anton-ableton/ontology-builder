import { useState } from 'react'

const types = { person: 'Преподаватели', process: 'Учебные объекты', group: 'Группы', doc: 'Источники' }

export default function GraphIndex({ nodes, active, onFocus }) {
  const [query, setQuery] = useState('')
  const needle = query.trim().toLocaleLowerCase('ru')
  const matches = nodes.filter(n => (needle || n.kind === 'person') &&
    n.detail.toLocaleLowerCase('ru').includes(needle))
  return <aside className="graph-index">
    <label>Поиск по карте
      <input type="search" value={query} onChange={e => setQuery(e.target.value)}
        placeholder="Преподаватель, группа, курс…" />
    </label>
    <div className="graph-matches">
      {Object.entries(types).map(([kind, name]) => {
        const items = matches.filter(n => n.kind === kind)
        return items.length > 0 && <section key={kind}>
          <strong>{name}</strong>
          {items.map(n => <button type="button" key={n.id} aria-pressed={active === n.id}
            onClick={() => onFocus(n.id)}>{n.detail}</button>)}
        </section>
      })}
      {!matches.length && <p>Совпадений нет.</p>}
    </div>
  </aside>
}
