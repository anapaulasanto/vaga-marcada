import { describeTrip, fortalezaNow, isPast, shiftTime } from './trip.js'

const storageKey = 'vaga-marcada.demo.v3'
const validStatuses = ['pending', 'awaiting_payment', 'confirmed', 'declined', 'expired', 'payment_expired', 'cancelled', 'ended']
const responseWindow = 5 * 60 * 1000
const paymentWindow = 10 * 60 * 1000
export const initialState = { search: null, reservation: null }
export const paymentMethods = { pix: 'Pix de teste', card: 'Cartão de teste' }

export function createReservation(trip) {
  const random = new Uint8Array(4)
  globalThis.crypto.getRandomValues(random)
  const suffix = Array.from(random, value => value.toString(16).padStart(2, '0')).join('').toUpperCase()
  return { trip, status: 'pending', code: `VM-${suffix}`, expiresAt: Date.now() + responseWindow }
}

export function isActive(reservation) {
  return ['pending', 'awaiting_payment', 'confirmed'].includes(reservation?.status)
}

export function currentReservation(reservation, timestamp = Date.now()) {
  if (reservation?.status === 'pending' && timestamp >= reservation.expiresAt) {
    return { ...reservation, status: 'expired' }
  }
  if (reservation?.status === 'awaiting_payment' && timestamp >= reservation.expiresAt) {
    return { ...reservation, status: 'payment_expired' }
  }
  if (reservation?.status === 'confirmed') {
    const end = shiftTime(reservation.trip.date, reservation.trip.time, reservation.trip.hours * 60)
    if (isPast(end.date, end.time, fortalezaNow(timestamp))) return { ...reservation, status: 'ended' }
  }
  return reservation
}

export function changeReservationStatus(reservation, next, timestamp = Date.now()) {
  const latest = currentReservation(reservation, timestamp)
  if (latest?.status === 'pending') {
    if (next === 'awaiting_payment') {
      return { ...latest, status: next, expiresAt: timestamp + paymentWindow }
    }
    if (next === 'declined' || next === 'expired') return { ...latest, status: next }
  }
  if (next === 'cancelled' && isActive(latest)) {
    const payment = latest.payment?.status === 'approved'
      ? { ...latest.payment, status: 'refunded' }
      : latest.payment
    return { ...latest, status: 'cancelled', payment }
  }
  return latest
}

export function simulatePayment(reservation, method, approved, timestamp = Date.now()) {
  const latest = currentReservation(reservation, timestamp)
  if (latest?.status !== 'awaiting_payment' || !Object.hasOwn(paymentMethods, method)) return latest

  const lot = describeTrip(latest.trip)?.lots.find(option => option.reservable)
  if (!lot) return latest
  return {
    ...latest,
    status: approved ? 'confirmed' : 'awaiting_payment',
    payment: { method, status: approved ? 'approved' : 'declined', amountCents: lot.priceCents },
  }
}

export function extendReservation(reservation, hours, timestamp = Date.now()) {
  const latest = currentReservation(reservation, timestamp)
  if (latest?.status !== 'confirmed' || hours !== latest.trip.hours + 1) return latest

  const trip = { ...latest.trip, hours }
  const lot = describeTrip(trip)?.lots.find(option => option.reservable && option.openForTrip)
  if (!lot) return latest

  const payment = latest.payment?.status === 'approved'
    ? { ...latest.payment, amountCents: latest.payment.amountCents + lot.hourlyCents }
    : latest.payment
  return { ...latest, trip, payment }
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
