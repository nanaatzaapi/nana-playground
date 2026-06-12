import './style.css'
import { gsap } from 'gsap'
import flatpickr from 'flatpickr'
import 'flatpickr/dist/flatpickr.min.css'

const amplitudeLinks = {
  northStar: 'https://analytics.amplitude.com/',
  funnel: 'https://analytics.amplitude.com/',
  integrations: 'https://analytics.amplitude.com/',
  aiResolutionMix: 'https://analytics.amplitude.com/',
  aiByStore: 'https://analytics.amplitude.com/',
}

const mockNorthStar = [
  { label: 'Weekly Messages Sent', value: '1,038,240', delta: '+12.4% vs prior week', trend: [18, 26, 21, 34, 30, 38, 46] },
  { label: 'Weekly Active Users', value: '42,870', delta: '+4.9% vs prior week', trend: [12, 15, 14, 18, 20, 19, 23] },
  { label: 'Weekly Active Stores', value: '3,446', delta: '+3.2% vs prior week', trend: [8, 9, 9, 11, 10, 12, 13] },
  { label: 'Activation Rate (Weekly)', value: '31.7%', delta: '+1.1 pts vs prior week', trend: [21, 25, 23, 26, 27, 30, 32] },
  { label: 'Retention Rate (Monthly)', value: '86.2%', delta: '+0.8 pts this month', trend: [74, 75, 77, 79, 80, 82, 86] },
  { label: 'Revenue per Account (Weekly)', value: '$482', delta: '+6.3% vs prior week', trend: [310, 328, 322, 356, 364, 401, 482] },
]

const mockFunnel = [
  { stage: 'Free Trial Started', value: 1250 },
  { stage: 'First Integration Connected', value: 920 },
  { stage: 'First Message Sent', value: 640 },
]

const mockWeeklyIntegrationConnected = [
  { week: 'Wk 1', value: 1032 },
  { week: 'Wk 2', value: 1148 },
  { week: 'Wk 3', value: 1096 },
  { week: 'Wk 4', value: 1211 },
  { week: 'Wk 5', value: 1184 },
  { week: 'Wk 6', value: 1268 },
]

const mockAiByStore = [
  { store: 'Store Alpha', messages: 12540, fullResolution: 71, fallbackRate: 12 },
  { store: 'Store Nova', messages: 9860, fullResolution: 67, fallbackRate: 14 },
  { store: 'Store Oak', messages: 7422, fullResolution: 74, fallbackRate: 10 },
  { store: 'Store Pix', messages: 6180, fullResolution: 63, fallbackRate: 16 },
]

const mockResolutionMix = [
  { label: 'No AI', value: 28, color: '#ef4444' },
  { label: 'AI Partial', value: 34, color: '#f59e0b' },
  { label: 'AI Full', value: 38, color: '#22c55e' },
]

function formatDateForInput(date) {
  return date.toISOString().slice(0, 10)
}

function getDefaultDateRange() {
  const end = new Date()
  const start = new Date()
  start.setDate(end.getDate() - 6)
  return {
    startDate: formatDateForInput(start),
    endDate: formatDateForInput(end),
  }
}

function formatDisplayDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

function formatRangeLabel(startDate, endDate) {
  if (!startDate || !endDate) return 'Pick a date'
  return `${formatDisplayDate(startDate)} - ${formatDisplayDate(endDate)}`
}

async function loadDashboardData(dateRange) {
  try {
    const params = new URLSearchParams({
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
    })
    const response = await fetch(`/api/amplitude/dashboard?${params.toString()}`)
    if (!response.ok) throw new Error('Amplitude API unavailable')
    return await response.json()
  } catch {
    return {
      northStar: mockNorthStar,
      funnel: mockFunnel,
      dailyIntegrationConnected: mockWeeklyIntegrationConnected,
      aiByStore: mockAiByStore,
      resolutionMix: mockResolutionMix,
    }
  }
}

function runAnimations() {
  gsap.from('.dashboard-header', {
    y: 24,
    opacity: 0,
    duration: 0.7,
  })

  gsap.from('.panel', {
    y: 24,
    opacity: 0,
    duration: 0.6,
    stagger: 0.12,
    delay: 0.2,
  })

  gsap.from('.kpi-card', {
    y: 18,
    opacity: 0,
    duration: 0.4,
    stagger: 0.05,
    delay: 0.35,
  })

  gsap.from('.bar-fill', {
    scaleX: 0,
    transformOrigin: 'left center',
    duration: 0.75,
    stagger: 0.08,
    delay: 0.5,
  })

  gsap.from('.column-bar', {
    scaleY: 0,
    transformOrigin: 'bottom center',
    duration: 0.75,
    stagger: 0.06,
    delay: 0.5,
  })

  gsap.from('.donut-chart', {
    scale: 0.82,
    opacity: 0,
    duration: 0.55,
    delay: 0.45,
  })

  gsap.from('tbody tr', {
    x: -16,
    opacity: 0,
    duration: 0.3,
    stagger: 0.07,
    delay: 0.6,
  })

  gsap.from('.legend li', {
    y: 10,
    opacity: 0,
    duration: 0.3,
    stagger: 0.08,
    delay: 0.5,
  })
}

function renderDashboard(data, dateRange) {
  const northStar = data.northStar
  const funnel = data.funnel
  const dailyIntegrationConnected = data.dailyIntegrationConnected
  const aiByStore = data.aiByStore
  const resolutionMix = data.resolutionMix
  const maxFunnel = Math.max(...funnel.map((item) => item.value))
  const maxIntegration = Math.max(...dailyIntegrationConnected.map((item) => item.value))
  const noAi = resolutionMix[0].value
  const aiPartial = resolutionMix[1].value
  const aiFull = resolutionMix[2].value

  const sparklinePoints = (points) => {
    const max = Math.max(...points)
    const min = Math.min(...points)
    const range = Math.max(max - min, 1)
    return points
      .map((point, index) => {
        const x = (index / (points.length - 1)) * 100
        const y = 100 - ((point - min) / range) * 100
        return `${x},${y}`
      })
      .join(' ')
  }

  const northStarCards = northStar
    .map(
      (metric) => `
      <article class="kpi-card">
        <p class="kpi-label">${metric.label}</p>
        <p class="kpi-value">${metric.value}</p>
        <p class="kpi-delta">${metric.delta}</p>
        <svg class="sparkline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points="${sparklinePoints(metric.trend || [1, 2, 3, 4, 5, 6, 7])}"></polyline>
        </svg>
      </article>
    `
    )
    .join('')

  const funnelRows = funnel
    .map(
      (step) => `
      <div class="bar-row">
        <div class="bar-head">
          <span>${step.stage}</span>
          <strong>${step.value.toLocaleString()}</strong>
        </div>
        <div class="bar-track">
          <span class="bar-fill" style="width: ${(step.value / maxFunnel) * 100}%"></span>
        </div>
      </div>
    `
    )
    .join('')

  const integrationRows = dailyIntegrationConnected
    .map(
      (item) => `
      <div class="column-item">
        <span class="column-value">${item.value}</span>
        <span class="column-bar" style="height: ${(item.value / maxIntegration) * 100}%"></span>
        <span class="column-label">${item.week}</span>
      </div>
    `
    )
    .join('')

  const resolutionLegend = resolutionMix
    .map(
      (item) =>
        `<li><span class="dot" style="background:${item.color}"></span>${item.label}<strong>${item.value}%</strong></li>`
    )
    .join('')

  const aiStoreRows = aiByStore
    .map(
      (store) => `
      <tr>
        <td>${store.store}</td>
        <td>${store.messages.toLocaleString()}</td>
        <td>${store.fullResolution}%</td>
        <td>${store.fallbackRate}%</td>
      </tr>
    `
    )
    .join('')

  document.querySelector('#app').innerHTML = `
  <main class="dashboard">
    <header class="dashboard-header">
      <div class="header-copy">
        <span class="badge">Design Ops</span>
        <h1>Design Performance Dashboard</h1>
      </div>
      <p>Track weekly impact, conversion, and AI outcomes for the design team.</p>
      <div class="date-range-picker">
        <p class="picker-label">Date Picker Range</p>
        <button id="date-picker-trigger" class="date-picker-trigger" type="button">
          <span class="calendar-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M8 2v3M16 2v3M3.5 9.5h17M6.2 4.5h11.6c1.7 0 2.7 1 2.7 2.7v10.6c0 1.7-1 2.7-2.7 2.7H6.2c-1.7 0-2.7-1-2.7-2.7V7.2c0-1.7 1-2.7 2.7-2.7Z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          <span id="date-picker-value">${formatRangeLabel(dateRange.startDate, dateRange.endDate)}</span>
        </button>
        <input id="date-range-input" type="text" hidden />
      </div>
    </header>

    <section class="panel">
      <div class="panel-title">
        <div>
          <h2>Section 1: North Star (Design Impact)</h2>
          <p class="panel-subtitle">Core weekly outcomes that indicate design performance.</p>
        </div>
        <a class="chart-link" href="${amplitudeLinks.northStar}" target="_blank" rel="noreferrer">View full chart in Amplitude</a>
      </div>
      <div class="kpi-grid">${northStarCards}</div>
    </section>

    <section class="panel panel-grid">
      <div class="panel-title full">
        <div>
          <h2>Section 2: Funnel Performance (Design = Conversion Engine)</h2>
          <p class="panel-subtitle">Drop-off and conversion quality across activation milestones.</p>
        </div>
      </div>

      <article class="panel-card">
        <div class="card-head">
          <h3>Free Trial to First Message Funnel</h3>
          <a class="chart-link small" href="${amplitudeLinks.funnel}" target="_blank" rel="noreferrer">View in Amplitude</a>
        </div>
        ${funnelRows}
      </article>

      <article class="panel-card">
        <div class="card-head">
          <h3>Weekly Integrations Connected</h3>
          <a class="chart-link small" href="${amplitudeLinks.integrations}" target="_blank" rel="noreferrer">View in Amplitude</a>
        </div>
        <div class="column-chart">${integrationRows}</div>
      </article>
    </section>

    <section class="panel panel-grid">
      <div class="panel-title full">
        <div>
          <h2>Section 3: AI Success</h2>
          <p class="panel-subtitle">AI assistance quality and fallback behavior by store.</p>
        </div>
      </div>

      <article class="panel-card">
        <div class="card-head">
          <h3>AI Resolution Rate Mix</h3>
          <a class="chart-link small" href="${amplitudeLinks.aiResolutionMix}" target="_blank" rel="noreferrer">View in Amplitude</a>
        </div>
        <div class="donut-wrap">
          <div
            class="donut-chart"
            style="--no-ai:${noAi}; --ai-partial:${aiPartial}; --ai-full:${aiFull};"
          >
            <span class="donut-center">${aiFull}%</span>
          </div>
          <div>
            <p class="muted">Full AI Resolution</p>
            <p class="donut-copy">Share of conversations fully resolved by AI.</p>
          </div>
        </div>
        <ul class="legend">${resolutionLegend}</ul>
      </article>

      <article class="panel-card full">
        <div class="card-head">
          <h3>AI Messages and Resolution by Store</h3>
          <a class="chart-link small" href="${amplitudeLinks.aiByStore}" target="_blank" rel="noreferrer">View in Amplitude</a>
        </div>
        <table>
          <thead>
            <tr>
              <th>Store</th>
              <th>AI Messages Sent</th>
              <th>AI Full Resolution Rate</th>
              <th>Fallback Rate</th>
            </tr>
          </thead>
          <tbody>${aiStoreRows}</tbody>
        </table>
      </article>
    </section>
  </main>
`

  runAnimations()
}

function initDateRangePicker(dateRange) {
  const input = document.querySelector('#date-range-input')
  const trigger = document.querySelector('#date-picker-trigger')
  const valueNode = document.querySelector('#date-picker-value')
  if (!input || !trigger || !valueNode) return

  const instance = flatpickr(input, {
    mode: 'range',
    dateFormat: 'Y-m-d',
    showMonths: 2,
    defaultDate: [dateRange.startDate, dateRange.endDate],
    positionElement: trigger,
    onClose(selectedDates) {
      if (selectedDates.length !== 2) return

      const nextRange = {
        startDate: formatDateForInput(selectedDates[0]),
        endDate: formatDateForInput(selectedDates[1]),
      }

      if (
        nextRange.startDate === dateRange.startDate &&
        nextRange.endDate === dateRange.endDate
      ) {
        return
      }

      refreshDashboard(nextRange)
    },
    onChange(selectedDates) {
      if (selectedDates.length === 1) {
        valueNode.textContent = formatDisplayDate(formatDateForInput(selectedDates[0]))
      }
      if (selectedDates.length === 2) {
        const startDate = formatDateForInput(selectedDates[0])
        const endDate = formatDateForInput(selectedDates[1])
        valueNode.textContent = formatRangeLabel(startDate, endDate)
      }
    },
  })

  trigger.addEventListener('click', () => {
    instance.open()
  })
}

async function refreshDashboard(dateRange) {
  const data = await loadDashboardData(dateRange)
  renderDashboard(data, dateRange)
  initDateRangePicker(dateRange)
}

refreshDashboard(getDefaultDateRange())