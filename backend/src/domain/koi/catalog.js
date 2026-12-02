import { importedProcesses } from './imported.js'

// Identifiers are shared by the API, navigation and RDF export.
export const people = {
  kogabaev: 'Н. Т. Когабаев',
  naydanov: 'Ч. А. Найданов',
  palchunov: 'Д. Е. Пальчунов',
  yakhyaeva: 'Г. Э. Яхъяева',
  rylov: 'В. Ю. Рылов',
  savostyanov: 'А. Н. Савостьянов',
  tregubov: 'А. С. Трегубов',
  vlasovVN: 'В. Н. Власов',
  zagoruiko: 'Н. Г. Загоруйко'
}
export const organizations = {
  nsu: 'Новосибирский государственный университет',
  koi: 'Кафедра общей информатики ФИТ НГУ',
  dmim: 'Кафедра дискретной математики и информатики ММФ НГУ',
  sobolev: 'Институт математики им. С. Л. Соболева СО РАН'
}
export const roles = {
  author: 'Автор программы',
  lecturer: 'Лектор курса',
  examiner: 'Проводит аттестацию',
  teacher: 'Преподаватель группы',
  universitySupervisor: 'Руководитель от НГУ',
  hostSupervisor: 'Руководитель от организации',
  thesisSupervisor: 'Руководитель ВКР',
  thesisCoSupervisor: 'Соруководитель ВКР',
  chair: 'Заведующий кафедрой на титуле'
}
const archive = 'https://fit-old.nsu.ru/data_/docs/'
export const processes = [
  {
    id: 'logic',
    module: 'course',
    type: 'Discipline',
    period: '2012',
    title: 'Прикладная логика',
    source: {
      label: 'Проект программы дисциплины',
      location: 'с. 1–2',
      url: archive + 'mag/program/2012-2014/PL.pdf'
    },
    facts: { discipline: 'Прикладная логика' },
    participants: { author: 'palchunov' },
    positions: { author: 'koi', teacher: 'koi' }
  },
  {
    id: 'java',
    module: 'course',
    type: 'Discipline',
    period: '2016',
    title: 'Объектно-ориентированное программирование на Java',
    source: {
      label: 'Рабочая программа дисциплины',
      location: 'титул и сведения о разработчике',
      url: archive + 'bak/OOP/4_RPD/09.03.01/_09.03.01_B13_rpd.pdf'
    },
    facts: {
      discipline: 'Объектно-ориентированное программирование на Java',
      semester: '4',
      lesson: 'Лабораторные занятия',
      assessment: 'Экзамен'
    },
    participants: { author: 'rylov' },
    positions: { author: 'koi', teacher: 'koi' }
  },
  {
    id: 'itTrends',
    module: 'course',
    type: 'Discipline',
    period: '2015',
    title: 'Современные тенденции развития информационных технологий',
    source: {
      label: 'Рабочая программа дисциплины',
      location: 'с. 1–2, разработчик программы',
      url: archive + 'mag/OOP/4_RPD/TRPS/_TRPS_OD3_rpd.pdf'
    },
    facts: {
      discipline: 'Современные тенденции развития информационных технологий',
      assessment: 'Устный экзамен'
    },
    participants: { author: 'savostyanov' },
    positions: { author: 'koi', teacher: 'koi' }
  },
  {
    id: 'cloudService',
    module: 'course',
    type: 'Discipline',
    period: null,
    title: 'Создание ИТ-сервиса в облачной инфраструктуре',
    source: {
      label: 'Каталог факультативов НГУ',
      location: 'описание курса, раздел об аттестации',
      url: 'https://education.nsu.ru/additional-courses/it/'
    },
    facts: { discipline: 'Создание ИТ-сервиса в облачной инфраструктуре' },
    participants: { examiner: 'tregubov' },
    positions: { examiner: 'koi', teacher: 'koi' }
  },
  {
    id: 'practice2018',
    module: 'practice',
    type: 'Practice',
    period: '2018',
    title: 'Учебная практика в ИМ СО РАН',
    source: {
      label: 'Приказ о направлении на практику',
      location: 'п. 2, строка об ИМ СО РАН',
      url: archive + 'prikazy/practika/Pract_uch_bak_280918.pdf'
    },
    facts: {},
    participants: {
      universitySupervisor: 'palchunov',
      hostSupervisor: 'palchunov'
    },
    positions: { universitySupervisor: 'nsu', hostSupervisor: 'sobolev' }
  },
  {
    id: 'thesis2022',
    module: 'thesis',
    type: 'Thesis',
    period: '2022',
    title: 'ВКР о диверсификации портфеля ценных бумаг',
    source: {
      label: 'Магистерская ВКР и задание',
      location: 'с. 1–2',
      url: 'https://bnct.inp.nsk.su/students/Diplom_M_Kuznetsov.pdf'
    },
    facts: { document: 'Diplom_M_Kuznetsov.pdf', due: '2022-05-20' },
    participants: { chair: 'palchunov', thesisSupervisor: 'yakhyaeva' },
    positions: { chair: 'koi', thesisSupervisor: 'koi' }
  },
  {
    id: 'programmingLogic',
    module: 'course',
    type: 'Discipline',
    period: '2025',
    title: 'Логические основы программирования',
    source: {
      label: 'Сообщение НГУ о хакатоне «Тезис Чёрча»',
      location: 'абзац о лекторах',
      url: 'https://t.me/s/nsuniversity/7114'
    },
    facts: { discipline: 'Логические основы программирования' },
    participants: { lecturer: 'yakhyaeva' },
    positions: { lecturer: 'koi', teacher: 'koi' }
  },
  {
    id: 'thesisNazarov2025',
    module: 'thesis',
    type: 'Thesis',
    period: '2025',
    author: 'Назаров Антон Константинович',
    title: 'Проектирование и разработка клиентской части для программной системы автоматизации бизнес-процессов кафедры',
    source: {
      label: 'Бакалаврская ВКР А. К. Назарова и задание',
      location: 'с. 1 — роли, с. 2 — срок сдачи',
      url: '/api/department/documents/nazarov-2025',
      identifier: 'urn:sha256:4ea5c32e57d7dd12a082677fe32170e92f8ac76905d3552ff3bbdab72aaa8730'
    },
    facts: { document: 'Text_NazarovAK.pdf', due: '2025-05-20' },
    participants: { thesisSupervisor: 'kogabaev', thesisCoSupervisor: 'naydanov', chair: 'palchunov' },
    positions: { thesisSupervisor: 'dmim', thesisCoSupervisor: 'koi', chair: 'koi' }
  },
  ...importedProcesses
]
