// mars game js

// DOM-елементи

const screens      = document.querySelectorAll('.screen')
const choiceBtns   = document.querySelectorAll('.choice-btn')
const starfield    = document.getElementById('starfield')
const missionLog   = document.getElementById('mission-log')
const resourcesGrid= document.getElementById('resources-grid')
const hudO2        = document.getElementById('hud-o2')
const hudPower     = document.getElementById('hud-power')
const hudName      = document.getElementById('hud-name')
const inventoryList= document.getElementById('inventory-list')
const achievList   = document.getElementById('achievements-list')
const progressBar  = document.getElementById('progress-bar')
const progressText = document.getElementById('progress-text')
const questTitle   = document.getElementById('quest-title')
const questText    = document.getElementById('quest-text')
const questChoices = document.getElementById('quest-choices')
const terminalMsg  = document.getElementById('terminal-msg')
const endIcon      = document.getElementById('end-icon')
const endTitle     = document.getElementById('end-title')
const endText      = document.getElementById('end-text')
const endStats     = document.getElementById('end-stats')
const nameInput    = document.getElementById('astronaut-name')
const btnEnter     = document.getElementById('btn-enter')
const btnRestart   = document.getElementById('btn-restart')
let btnbackground = document.querySelector('.btn-bc')
let btnsoundeffect = document.querySelector('.btn-sdef')
let BCaudio = new Audio('audio/background.mp3')
let btnaudio = new Audio('audio/button_effect.mp3')
// Клас гравця
BCaudio.volume = 0.3
btnaudio.volume = 0.5

class Astronaut {
  constructor(name) {
    this.name      = name
    this.inventory = []
    this.choices   = []
    this.score     = 0
    this.startTime = Date.now()
  }

  pickItem(item) {
    if (this.inventory.includes(item)) return false
    this.inventory.push(item)
    return true
  }

  hasItem(item) { return this.inventory.includes(item) }

  getTime() {
    return Math.floor((Date.now() - this.startTime) / 1000)
  }
}

// сюжет

const nodes = [
  {
    id: 'start',
    title: '🚀 ЦЕНТР УПРАВЛІННЯ',
    text: 'SOL 1247, 06:32. Будить сирена — десь у секторі B-4 тече кисень, головний комп завис. Ти один на зміні. Що робиш?',
    bg: 'control',
    choices: [
      { label: "Глянути що з комп'ютером",  next: 'computer',   item: null,       points: 5 },
      { label: 'Бігти до B-4',              next: 'sector_b4',  item: null,       points: 3 },
      { label: 'Спочатку надіти скафандр',  next: 'suit_room',  item: 'Скафандр', points: 8 },
    ]
  },
  {
    id: 'computer',
    title: '💻 ТЕРМІНАЛ',
    text: 'Екран моргає. У логах видно: насос кисню вирубився о 06:28. Є резервний протокол перезапуску.',
    bg: 'terminal',
    choices: [
      { label: 'Запустити резервний протокол',      next: 'pump_restart', item: 'Ключ-карта', points: 10 },
      { label: 'Скинути лог на диск і йти до B-4',  next: 'sector_b4',   item: 'Лог-диск',   points: 7  },
      { label: 'Зателефонувати на Землю',            next: 'radio',       item: null,         points: 4  },
    ]
  },
  {
    id: 'suit_room',
    title: '🧑‍🚀 КІМНАТА СКАФАНДРІВ',
    text: 'Одягнув аварійний скафандр. Кисню на чотири години. На стіні — схема бази з маршрутом до B-4.',
    bg: 'suits',
    choices: [
      { label: 'Взяти схему і рушати до B-4', next: 'sector_b4', item: 'Схема бази', points: 10 },
      { label: 'Спочатку перевірити термінал', next: 'computer',  item: null,         points: 6  },
      { label: 'Взяти ремнабір і іти напряму', next: 'sector_b4', item: 'Ремнабір',  points: 8  },
    ]
  },
  {
    id: 'radio',
    title: '📻 РАДІОЗВ\'ЯЗОК',
    text: 'Земля відповіла за чотири хвилини. Оператор каже: «Виконай EO-7 — перекрий клапан у B-4, потім вручну перезапусти насос».',
    bg: 'radio',
    choices: [
      { label: 'Зробити як сказали', next: 'sector_b4',    item: 'Протокол EO-7', points: 12 },
      { label: 'Уточнити деталі',    next: 'pump_restart', item: null,            points: 5  },
    ]
  },
  {
    id: 'pump_restart',
    title: '⚙️ СЕРВЕРНА',
    text: 'Протокол пішов... 67%... і впав. Потрібен фізичний ключ. Металева скринька на стіні.',
    bg: 'server',
    choices: [
      { label: 'Відкрити скриньку і вставити ключ', next: 'sector_b4', item: null,        points: 10 },
      { label: 'Знайти обхід у коді',                next: 'sector_b4', item: 'USB-патч', points: 15 },
    ]
  },
  {
    id: 'sector_b4',
    title: '⚠️ СЕКТОР B-4',
    text: 'Кисневий туман стелиться по підлозі. У трубі — тріщина сантиметра три. Тиск падає.',
    bg: 'danger',
    choices: [
      { label: 'Закрити аварійний клапан', next: 'valve', item: null, points: 10 },
      { label: 'Залатати ремнабором',       next: 'patch', item: null, points: 12, requires: 'Ремнабір' },
      { label: 'Виконати EO-7',             next: 'valve', item: null, points: 15, requires: 'Протокол EO-7' },
    ]
  },
  {
    id: 'valve',
    title: '🔧 КЛАПАН',
    text: 'Клапан заіржавів. Довелось наналягти — три спроби, і нарешті клацнув. Потік зупинено.',
    bg: 'repair',
    choices: [{ label: 'Доповісти в центр', next: 'victory', item: null, points: 10 }]
  },
  {
    id: 'patch',
    title: '🩹 РЕМОНТ',
    text: 'Ремнабір спрацював як треба. Дев\'яносто секунд — і тріщина закрита. Тиск вирівнявся.',
    bg: 'repair',
    choices: [
      { label: 'Перевірити решту труб', next: 'bonus_check', item: null, points: 15 },
      { label: 'Доповісти в центр',     next: 'victory',     item: null, points: 10 }
    ]
  },
  {
    id: 'bonus_check',
    title: '🔍 ДОДАТКОВА ПЕРЕВІРКА',
    text: 'Знайшов ще дві дрібні тріщини. Сім хвилин роботи — і можна спати спокійно кілька тижнів.',
    bg: 'repair',
    choices: [
      { label: 'Завершити', next: 'victory', item: 'Медаль «Пильність»', points: 20 }
    ]
  },
  {
    id: 'victory',
    title: '🏆 МІСІЮ ВИКОНАНО',
    text: '',
    bg: null,
    choices: [],
    isEnd: true
  }
]

// Ресурси

const resources = {
  oxygen: { label: 'Кисень',    icon: '🫁', value: 98, color: '#4caf7d' },
  power:  { label: 'Енергія',   icon: '⚡', value: 87, color: '#f0c040' },
  water:  { label: 'Вода',      icon: '💧', value: 74, color: '#5ba4cf' },
  food:   { label: 'Продовол.', icon: '🍱', value: 61, color: '#e8b86d' },
  comm:   { label: "Зв'язок",   icon: '📡', value: 55, color: '#c87eff' },
}

// Досягнення 

const ACHIEVEMENTS = [
  { id: 'first_step', icon: '👣', name: 'Перший крок',  check: () => player && player.choices.length >= 1 },
  { id: 'collector',  icon: '🎒', name: 'Збирач',       check: () => player && player.inventory.length >= 2 },
  { id: 'strategist', icon: '🧠', name: 'Стратег',      check: () => player && player.score >= 30 },
  { id: 'survivor',   icon: '🛡️', name: 'Виживальник',  check: () => player && player.hasItem('Скафандр') },
]

// Стан гри

let player        = null
let currentNode   = null
let resourceTimer = null
let missionSteps  = 0
const MAX_STEPS   = 5
const unlocked    = new Set()

// Зоряне тло 

;(function () {
  const canvas = starfield
  const ctx    = canvas.getContext('2d')
  let stars    = []
  let clusters = []

  function resize() {
    canvas.width  = window.innerWidth
    canvas.height = window.innerHeight
    buildClusters()
  }

  function buildClusters() {
    clusters = []
    const n = 4 + Math.floor(Math.random() * 3)
    for (let i = 0; i < n; i++) {
      clusters.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 60 + Math.random() * 120
      })
    }
  }

  function makeStars() {
    stars = []
    const baseCount = Math.floor((canvas.width * canvas.height) / 7000)
    for (let i = 0; i < baseCount; i++) {
      stars.push(makeStar(Math.random() * canvas.width, Math.random() * canvas.height, false))
    }
    clusters.forEach(function (c) {
      const cnt = 8 + Math.floor(Math.random() * 18)
      for (let j = 0; j < cnt; j++) {
        const angle = Math.random() * Math.PI * 2
        const dist  = Math.pow(Math.random(), 1.6) * c.r
        stars.push(makeStar(c.x + Math.cos(angle) * dist, c.y + Math.sin(angle) * dist, true))
      }
    })
  }

  function makeStar(x, y, inCluster) {
    const driftAngle = (Math.random() - 0.5) * 0.4
    const speed      = 0.04 + Math.random() * 0.12
    return {
      x,
      y,
      r:   inCluster
             ? 0.3 + Math.random() * 1.4
             : (Math.random() < 0.07 ? 1.2 + Math.random() * 0.9 : 0.2 + Math.random() * 0.8),
      a:   Math.random(),
      da:  (Math.random() < 0.5 ? 1 : -1) * (0.003 + Math.random() * 0.012),
      vx:  Math.cos(driftAngle) * speed,
      vy:  Math.sin(driftAngle) * speed,
      hue: Math.random() < 0.15
             ? (Math.random() < 0.5 ? 200 : 340)
             : 30 + Math.random() * 20,
      sat: inCluster ? 20 + Math.random() * 40 : 5 + Math.random() * 25
    }
  }

  function maybeFlare(s) {
    if (Math.random() < 0.0003) s._flare = 1.0
    if (s._flare > 0) {
      s._flare -= 0.04
      return Math.min(1, s.a + s._flare * 0.7)
    }
    return s.a
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i]
      s.a += s.da
      if (s.a >= 1)      { s.a = 1; s.da = -Math.abs(s.da) }
      else if (s.a <= 0) { s.a = 0; s.da =  Math.abs(s.da) }
      s.x += s.vx
      s.y += s.vy
      const pad = 4
      if (s.x < -pad)                s.x = canvas.width  + pad
      else if (s.x > canvas.width  + pad) s.x = -pad
      if (s.y < -pad)                s.y = canvas.height + pad
      else if (s.y > canvas.height + pad) s.y = -pad
      const alpha = maybeFlare(s)
      if (s.r > 1.0) {
        const grd = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 3.5)
        grd.addColorStop(0,   `hsla(${s.hue},${s.sat}%,95%,${alpha * 0.55})`)
        grd.addColorStop(0.4, `hsla(${s.hue},${s.sat}%,90%,${alpha * 0.18})`)
        grd.addColorStop(1,   `hsla(${s.hue},${s.sat}%,80%,0)`)
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r * 3.5, 0, Math.PI * 2)
        ctx.fillStyle = grd
        ctx.fill()
      }
      ctx.beginPath()
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
      ctx.fillStyle = `hsla(${s.hue},${s.sat}%,97%,${alpha * 0.85})`
      ctx.fill()
    }
    requestAnimationFrame(draw)
  }

  resize()
  makeStars()
  window.addEventListener('resize', function () { resize(); makeStars() })
  draw()
})()

// утиліти

function showScreen(id) {
  screens.forEach(s => s.classList.remove('active'))
  document.getElementById(id).classList.add('active')
}

function addLog(text, important) {
  const time  = new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const entry = document.createElement('div')
  entry.className = important ? 'log-entry important' : 'log-entry'
  entry.innerHTML = '<span class="log-time">' + time + '</span>' + text
  missionLog.prepend(entry)
  while (missionLog.children.length > 30) missionLog.removeChild(missionLog.lastChild)
}

function notify(text, icon = '📢') {
  const el = document.createElement('div')
  el.className = 'notification'
  el.innerHTML = '<span class="notification-icon">' + icon + '</span>' + text
  document.body.appendChild(el)
  setTimeout(function () {
    el.classList.add('fade-out')
    setTimeout(function () { el.remove() }, 400)
  }, 3000)
}

function drawResources() {
  resourcesGrid.innerHTML = ''
  for (const key in resources) {
    const r   = resources[key]
    const row = document.createElement('div')
    row.className = 'resource-row'
    row.innerHTML =
      '<span class="resource-icon">' + r.icon + '</span>' +
      '<span class="resource-name">' + r.label + '</span>' +
      '<div class="resource-bar-wrap"><div class="resource-bar" style="width:' + r.value + '%;background:' + r.color + '"></div></div>' +
      '<span class="resource-val">' + Math.round(r.value) + '%</span>'
    resourcesGrid.appendChild(row)
  }

  const o2 = resources.oxygen.value
  const pw = resources.power.value

  hudO2.textContent = Math.round(o2) + '%'
  hudO2.className   = 'hud-value ' + (o2 > 60 ? 'stat-ok' : o2 > 30 ? 'stat-warn' : 'stat-danger')

  hudPower.textContent = Math.round(pw) + '%'
  hudPower.className   = 'hud-value ' + (pw > 60 ? 'stat-ok' : pw > 30 ? 'stat-warn' : 'stat-danger')
}

function startDecay() {
  resourceTimer = setInterval(function () {
    const crisisNodes = ['sector_b4', 'valve', 'patch']
    const crisis = currentNode && crisisNodes.includes(currentNode.id)

    resources.oxygen.value = Math.max(10, resources.oxygen.value - (crisis ? 2 : 0.3))
    resources.power.value  = Math.max(5,  resources.power.value  - 0.2)

    drawResources()

    if (resources.oxygen.value <= 30 && resources.oxygen.value > 28) {
      notify('⚠️ Мало кисню!', '🆘')
      addLog('ТРИВОГА: Кисень нижче 30%!', true)
    }
  }, 2000)
}

function drawInventory() {
  if (!player.inventory.length) {
    inventoryList.innerHTML = '<span class="empty-hint">Порожньо</span>'
    return
  }
  inventoryList.innerHTML = player.inventory.map(function (i) {
    return '<div class="inv-item">' + i + '</div>'
  }).join('')
}

function checkAchievements() {
  for (let i = 0; i < ACHIEVEMENTS.length; i++) {
    const a = ACHIEVEMENTS[i]
    if (unlocked.has(a.id) || !a.check()) continue
    unlocked.add(a.id)
    achievList.insertAdjacentHTML('beforeend',
      '<div class="ach-item"><span class="ach-icon">' + a.icon + '</span><span class="ach-name">' + a.name + '</span></div>')
    notify(a.icon + ' Досягнення: «' + a.name + '»', '🏅')
    addLog('✨ Досягнення: «' + a.name + '»', true)
  }
}

function updateProgress() {
  missionSteps++
  const pct = Math.min(100, Math.round(missionSteps / MAX_STEPS * 100))
  progressBar.style.width  = pct + '%'
  progressText.textContent = Math.min(missionSteps, MAX_STEPS) + ' / ' + MAX_STEPS
}

// навігація між вузлами 

function goToNode(nodeId) {
  const node = nodes.find(n => n.id === nodeId) ?? null
  if (!node) {
    console.warn('вузол не знайдено:', nodeId)
    return
  }

  currentNode = node

  if (node.isEnd) {
    endGame()
    return
  }

  questTitle.textContent = node.title

  questText.style.opacity    = '0'
  questText.style.transition = 'opacity .4s'
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      questText.textContent = node.text
      questText.style.opacity = '1'
    })
  })

  questChoices.innerHTML = ''
  node.choices.forEach(function (choice) {
    const locked = choice.requires && !player.hasItem(choice.requires)
    const btn    = document.createElement('button')
    btn.className   = locked ? 'choice-btn disabled' : 'choice-btn'
    btn.textContent = locked
      ? choice.label + ' [потрібен: ' + choice.requires + ']'
      : choice.label
    if (!locked) btn.addEventListener('click', makeChoiceHandler(node, choice))
    questChoices.appendChild(btn)
  })

  addLog('Перехід: ' + node.title)
  terminalMsg.textContent = 'Зараз: ' + node.title
}

function makeChoiceHandler(node, choice) {
  return function () {
    btnaudio.currentTime = 0
    btnaudio.play()
    choiceBtns.forEach(b => b.classList.add('disabled'))

    
    player.choices.push({ node: node.id, label: choice.label })
    player.score += choice.points

    if (choice.item && player.pickItem(choice.item)) {
      notify('Отримано: ' + choice.item, '🎒')
      addLog('🎒 Підібрано: ' + choice.item, true)
      drawInventory()
    }

    updateProgress()
    checkAchievements()
    addLog('▸ Вибір: «' + choice.label + '» (+' + choice.points + ' очок)')
    terminalMsg.textContent = 'Дія: ' + choice.label

    setTimeout(function () { goToNode(choice.next) }, 380)
    
  }
}

// кінець

function endGame() {
  clearInterval(resourceTimer)

  const t       = player.getTime()
  const timeStr = Math.floor(t / 60) + 'хв ' + (t % 60) + 'с'

  let icon, title, text

  if (player.score >= 60) {
    icon  = '🏆'
    title = 'ЛЕГЕНДА МАРСА'
    text  = player.name + ', це було бездоганно. Земля вже знає твоє ім\'я.'
  } else if (player.score >= 35) {
    icon  = '✅'
    title = 'МІСІЮ ВИКОНАНО'
    text  = 'Непогано, ' + player.name + '. База ціла, але дещо можна було зробити краще.'
  } else {
    icon  = '⚠️'
    title = 'ВИЖИЛИ'
    text  = player.name + ', цього разу пронесло. Перечитай протоколи перед наступною зміною.'
  }

  try {
    localStorage.setItem('mars_record', JSON.stringify({ name: player.name, score: player.score, time: timeStr }))
  } catch (e) {
    console.info('mars_record не збережено:', e.name)
  }

  document.cookie = 'mars_pilot=' + encodeURIComponent(player.name) + ';max-age=86400;path=/'

  endIcon.textContent  = icon
  endTitle.textContent = title
  endText.textContent  = text
  endStats.innerHTML =
    '<div class="end-stat"><span class="end-stat-val">' + player.score + '</span><span class="end-stat-label">ОЧОК</span></div>' +
    '<div class="end-stat"><span class="end-stat-val">' + timeStr + '</span><span class="end-stat-label">ЧАС</span></div>' +
    '<div class="end-stat"><span class="end-stat-val">' + player.inventory.length + '</span><span class="end-stat-label">ПРЕДМЕТІВ</span></div>' +
    '<div class="end-stat"><span class="end-stat-val">' + unlocked.size + '</span><span class="end-stat-label">ДОСЯГНЕНЬ</span></div>'

  showScreen('screen-end')
}

// старт

function startGame(name) {
  BCaudio.loop = true
  BCaudio.play().catch(function(e) {
    console.warn('Аудио не запустилось:', e)
  })
  
  player = new Astronaut(name)
  currentNode = null
  missionSteps = 0
  progressBar.style.width  = '0%'
  progressText.textContent = '0 / ' + MAX_STEPS
  unlocked.clear()

  resources.oxygen.value = 98
  resources.power.value  = 87
  resources.water.value  = 74
  resources.food.value   = 61
  resources.comm.value   = 55

  missionLog.innerHTML    = ''
  achievList.innerHTML    = ''
  inventoryList.innerHTML = '<span class="empty-hint">Порожньо</span>'
  hudName.textContent     = name.toUpperCase()

  showScreen('screen-main')
  drawResources()
  startDecay()

  addLog('🚀 ' + name + ' заступив на зміну. SOL 1247.', true)
  addLog('📡 Усі системи в нормі.')

  goToNode('start')
}

function getSavedName() {
  const found = document.cookie.split(';').find(c => c.trim().startsWith('mars_pilot='))
  return found ? decodeURIComponent(found.split('=')[1]) : null
}

// події 


btnEnter.addEventListener('click', function () {
  const name = nameInput.value.trim().replace(/[<>]/g, '')
  console.log('name length:', name.length)
  if (name.length < 2) {
    alert("Введи ім'я (мінімум 2 символи)", '⚠️')
  }else{
    startGame(name)}
})

nameInput.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') btnEnter.click()
})

btnRestart.addEventListener('click', function () {
  showScreen('screen-login')
  const saved = getSavedName()
  if (saved) {
    nameInput.value = saved
    notify('З поверненням, ' + saved + '!', '👋')
  }
})

window.addEventListener('load', function () {
  const saved = getSavedName()
  if (saved) nameInput.value = saved
})
btnbackground.addEventListener('click', function () {
  if (BCaudio.paused) {
    BCaudio.play()
    btnbackground.textContent = '🎵 Музика: ВКЛ'
  } else {
    BCaudio.pause()
    btnbackground.textContent = '🎵 Музика: ВИКЛ'
  }
})

btnsoundeffect.addEventListener('click', function () {
  if (btnaudio.muted) {
    btnaudio.muted = false
    btnsoundeffect.textContent = '🔊 Еффекти: ВКЛ'
  } else {
    btnaudio.muted = true
    btnsoundeffect.textContent = '🔊 Еффекти: ВИКЛ'
  }
})