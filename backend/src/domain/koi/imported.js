import schedule from './schedule-2026-11.json' with { type: 'json' }

import placements from './placements-archive.json' with { type: 'json' }

const offerings = schedule.map(({ id, teacher, discipline, group, lesson, teacherUrl, groupUrl }) => ({
  id,
  module: 'course',
  type: 'CourseOffering',
  period: '2026',
  title: discipline + ' · ' + group + ' · ' + lesson,
  source: {
    label: 'Расписание преподавателя НГУ',
    location: 'Группа ' + group + ', снимок 12.11.2026',
    url: teacherUrl,
    corroboration: { label: 'Расписание группы ' + group, url: groupUrl }
  },
  facts: { discipline, group, lesson },
  participants: { teacher },
  positions: { teacher: 'nsu' }
}))

const archive = 'https://fit-old.nsu.ru/data_/docs/prikazy/practika/'
function placement(id, year, kind, institutionSupervisor, hostSupervisor, file, location) {
  return {
    id, module: 'practice', type: 'Practice', period: year,
    title: kind + ' в ИМ СО РАН · ' + location,
    source: { label: 'Приказ ФИТ о практике', location: 'Раздел об ИМ СО РАН, ' + location + ' (архивная текстовая копия)', url: archive + file },
    facts: { kind },
    participants: { universitySupervisor: institutionSupervisor, hostSupervisor },
    positions: { universitySupervisor: 'nsu', hostSupervisor: 'sobolev' }
  }
}
export const importedProcesses = [
  ...offerings,
  ...placements.map(({ id, year, kind, nsu, host, file, location }) =>
    placement(id, year, kind, nsu, host, file, location)
  ),
  {
    id: 'zet2005', module: 'thesis', type: 'Thesis', period: '2005',
    title: 'Новые версии алгоритма ZET для заполнения пробелов в эмпирических таблицах',
    source: { label: 'Опубликованный текст дипломной работы КОИ', location: 'Титульный лист, 2005 год', url: 'https://zetbraid.narod.ru/' },
    facts: { document: 'Текст дипломной работы, 2005' },
    participants: { thesisSupervisor: 'zagoruiko' },
    positions: { thesisSupervisor: null, chair: 'koi' }
  }
]
