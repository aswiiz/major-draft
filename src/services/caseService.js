import { CASES, PERSONS, STATIONS, OFFICERS } from '../data/mockData'
import { API_BASE, ApiError, demoLatency, request } from './http'

/** Case + person service. Shapes mirror the planned Django serializers. */

/**
 * Reports filed in this demo build. There is no backend, so they are kept in
 * sessionStorage: they survive reloads and route changes for the signed-in
 * session. The shape matches the seed records, so the same list, card and
 * detail screens render them unchanged.
 */
const STORAGE_KEY = 'st.demo.cases.v1'

function readStore() {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}')
    return {
      cases: Array.isArray(parsed.cases) ? parsed.cases : [],
      persons: Array.isArray(parsed.persons) ? parsed.persons : [],
    }
  } catch {
    return { cases: [], persons: [] }
  }
}

const stored = readStore()
const createdCases = stored.cases
const createdPersons = stored.persons

function persist() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ cases: createdCases, persons: createdPersons }))
  } catch {
    /* Quota or privacy mode: the report still works for this page view. */
  }
}

const findPerson = (id) => createdPersons.find((p) => p.id === id) || PERSONS.find((p) => p.id === id)

const decorate = (report) => ({
  ...report,
  person: findPerson(report.personId),
  station: STATIONS.find((s) => s.id === report.stationId),
  officer: OFFICERS.find((o) => o.id === report.officerId),
})

export async function listCases({ scope = 'all', reporterId, stationId } = {}) {
  if (API_BASE) {
    const params = new URLSearchParams()
    if (stationId) params.set('station', stationId)
    if (reporterId) params.set('reporter', reporterId)
    return request(`/api/cases/?${params.toString()}`)
  }
  await demoLatency()
  let rows = [...createdCases, ...CASES].map(decorate)
  if (reporterId) rows = rows.filter((c) => c.reporterId === reporterId)
  if (stationId) rows = rows.filter((c) => c.stationId === stationId)
  return rows
}

export async function getCase(caseId) {
  if (API_BASE) return request(`/api/cases/${caseId}/`)
  await demoLatency(220, 480)
  const found = createdCases.find((c) => c.id === caseId) || CASES.find((c) => c.id === caseId)
  if (!found) throw new ApiError('Case not found or access denied.', 404)
  return decorate(found)
}

export async function listPersons() {
  if (API_BASE) return request('/api/persons/')
  await demoLatency()
  return PERSONS
}

export async function createCase(payload) {
  if (API_BASE) return request('/api/cases/', { method: 'POST', body: payload })
  await demoLatency(800, 1200)
  const existing = new Set([...createdCases, ...CASES].map((c) => c.id))
  let serial = 150
  while (existing.has(`MP-2026-${String(serial).padStart(4, '0')}`)) serial += 1
  const caseId = `MP-2026-${String(serial).padStart(4, '0')}`
  const personId = `PSN-${9000 + createdPersons.length + 1}`
  const reportedAt = new Date().toISOString()

  createdPersons.push({
    id: personId,
    name: payload.person.name,
    age: payload.person.age,
    gender: payload.person.gender,
    height: payload.person.height || '—',
    weight: payload.person.weight || '—',
    complexion: payload.person.complexion || '—',
    hair: payload.person.hair || '—',
    eyes: payload.person.eyes || '—',
    identifyingMarks: payload.person.identifyingMarks || 'None recorded',
    clothing: payload.person.clothing,
    languages: payload.person.languages || '—',
    medicalNotes: payload.person.medicalNotes || 'None recorded',
    photoSource: payload.person.photoSource,
    status: 'missing',
  })

  const record = {
    id: caseId,
    personId,
    reporterId: payload.submittedBy,
    stationId: payload.stationId,
    officerId: null,
    status: 'active',
    priority: 'high',
    risk: 'Newly registered · awaiting officer assignment',
    progress: 10,
    detections: 0,
    lat: payload.lastSeen.lat,
    lng: payload.lastSeen.lng,
    lastSeenAt: payload.lastSeen.at,
    lastSeenLocation: payload.lastSeen.landmark,
    lastSeenArea: payload.lastSeen.area,
    description: payload.lastSeen.description,
    reportedAt,
    complaintNo: payload.complaint?.complaintNo || 'Not yet registered',
    reporter: payload.reporter,
    timeline: [
      {
        at: reportedAt,
        title: 'Report submitted',
        detail: 'Structured report received through the family portal and queued for station triage.',
        kind: 'info',
      },
    ],
  }
  createdCases.unshift(record)
  persist()
  return decorate(record)
}

export async function assignCase({ caseId, officerId }) {
  if (API_BASE) return request(`/api/cases/${caseId}/assign/`, { method: 'POST', body: { officerId } })
  await demoLatency(400, 700)
  return { caseId, officerId, assigned: true }
}

export async function updateCaseStatus({ caseId, status, note }) {
  if (API_BASE) return request(`/api/cases/${caseId}/status/`, { method: 'POST', body: { status, note } })
  await demoLatency(400, 700)
  return { caseId, status, note }
}

export async function listStations() {
  if (API_BASE) return request('/api/stations/')
  await demoLatency(200, 400)
  return STATIONS
}

export async function listOfficers() {
  if (API_BASE) return request('/api/officers/')
  await demoLatency(200, 400)
  return OFFICERS
}
