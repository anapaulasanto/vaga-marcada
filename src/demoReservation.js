import { describeTrip, fortalezaNow, isPast, shiftTime } from './trip.js'

const storageKey = 'vaga-marcada.demo.v3'
const validStatuses = ['pending', 'confirmed', 'declined', 'expired', 'cancelled', 'ended']
const responseWindow = 5 * 60 * 1000
export const initialState = { search: null, reservation: null }

export function createReservation(trip) {
  const random = new Uint8Array(4)
  globalThis.crypto.getRandomValues(random)
  const suffix = Array.from(random, value => value.toString(16).padStart(2, '0')).join('').toUpperCase()
  return { trip, status: 'pending', code: `VM-${suffix}`, expiresAt: Date.now() + responseWindow }
}

export function isActive(reservation) {
  return ['pending', 'confirmed'].includes(reservation?.status)
}

export function currentReservation(reservation, timestamp = Date.now()) {
  if (reservation?.status === 'pending' && timestamp >= reservation.expiresAt) {
    return { ...reservation, status: 'expired' }
  }
  if (reservation?.status === 'confirmed') {
    const end = shiftTime(reservation.trip.date, reservation.trip.time, reservation.trip.hours * 60)
    if (isPast(end.date, end.time)) return { ...reservation, status: 'ended' }
  }
  return reservation
}

function readStored(storage, key) {
  try {
    return window[storage].getItem(key)
  } catch {
    return null
  }
}

export function readDemo() {
  try {
    const saved = JSON.parse(readStored('localStorage', storageKey) ?? readStored('sessionStorage', storageKey)
      ?? readStored('sessionStorage', 'vaga-marcada.demo.v2'))
    if (saved) {
      const { reservation } = saved
      return {
        search: describeTrip(saved.search) ? saved.search : null,
        reservation: validStatuses.includes(reservation?.status) && describeTrip(reservation.trip)
          ? { expiresAt: Date.now() + responseWindow, code: 'VM-204', ...reservation }
          : null,
      }
    }

    const status = readStored('sessionStorage', 'vaga-marcada.demo.v1')
    if (['pending', 'confirmed'].includes(status)) {
      const search = { destination: 'centro', date: fortalezaNow().date, time: '13:40', hours: 2 }
      return { search, reservation: { trip: search, expiresAt: Date.now() + responseWindow, code: 'VM-204', status } }
    }
  } catch {
    // Uma reserva de demonstração inválida não impede uma nova busca.
  }
  return initialState
}

export function writeDemo(state) {
  for (const storage of ['localStorage', 'sessionStorage']) {
    try {
      window[storage].setItem(storageKey, JSON.stringify(state))
      return
    } catch {
      // Tenta o próximo armazenamento disponível.
    }
  }
}
