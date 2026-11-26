export const centerDestination = {
  id: 'centro',
  name: 'Centro',
  street: 'Rua Senador Pompeu',
  lots: [
    { name: 'Estacionamento A', hourlyCents: 600, walkMinutes: 2, reservable: false, opening: [6, 22], clearance: '2,00 m', stepFree: false },
    { name: 'Estacionamento B', hourlyCents: 750, walkMinutes: 3, reservable: true, clearance: '2,20 m', stepFree: true, graceMinutes: 15 },
  ],
}

// Os destinos antigos ainda identificam as reservas já salvas.
const destinations = [
  centerDestination,
  {
    id: 'coco',
    name: 'Cocó',
    street: 'Avenida Santos Dumont',
    lots: [
      { name: 'Estacionamento Cocó', hourlyCents: 700, walkMinutes: 5, reservable: false, clearance: '2,10 m', stepFree: true },
      { name: 'Garagem do Parque', hourlyCents: 850, walkMinutes: 3, reservable: true, clearance: '2,20 m', stepFree: true, graceMinutes: 15 },
    ],
  },
  {
    id: 'aldeota',
    name: 'Aldeota',
    street: 'Avenida Dom Luís',
    lots: [
      { name: 'Estacionamento Aldeota', hourlyCents: 750, walkMinutes: 4, reservable: false, clearance: '2,10 m', stepFree: true },
      { name: 'Garagem Dom Luís', hourlyCents: 900, walkMinutes: 2, reservable: true, opening: [7, 23], clearance: '1,95 m', stepFree: false, graceMinutes: 15 },
    ],
  },
]

export const durations = [1, 2, 3, 4, 5, 6, 7, 8]
export const buffers = [0, 5, 10, 15, 20]

const localClock = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Fortaleza',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const dateLabel = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatPrice(cents) {
  return currency.format(cents / 100)
}

export function fortalezaNow(timestamp = Date.now()) {
  const parts = Object.fromEntries(localClock.formatToParts(new Date(timestamp)).map(({ type, value }) => [type, value]))
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` }
}

export function durationLabel(hours) {
  return hours === 1 ? '1 hora' : `${hours} horas`
}

function clockTime(hour) {
  return `${String(hour).padStart(2, '0')}:00`
}

export function shiftTime(date, time, minutes) {
  const wallTime = new Date(`${date}T${time}:00Z`)
  if (Number.isNaN(wallTime.getTime())) return null
  wallTime.setUTCMinutes(wallTime.getUTCMinutes() + minutes)
  const iso = wallTime.toISOString()
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) }
}

export function isPast(date, time, now = fortalezaNow()) {
  return date < now.date || (date === now.date && time < now.time)
}

export function parkingSuggestion(destination, date, time, buffer) {
  const place = destinations.find(({ id }) => id === destination)
  if (!place || !buffers.includes(buffer)) return null
  const longestWalk = Math.max(...place.lots.map(lot => lot.walkMinutes))
  return shiftTime(date, time, -(longestWalk + buffer))
}

export function isCenterSearch(query) {
  const text = query.toLowerCase().trim().replace(/\s+/g, ' ')
  return ['centro', 'centro de fortaleza', 'rua senador pompeu', 'senador pompeu'].includes(text)
}

export function departureLabel(time, hours) {
  const [hour, minute] = time.split(':').map(Number)
  const departureHour = hour + hours
  const end = `${String(departureHour % 24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  return departureHour >= 24 ? `${end} do dia seguinte` : end
}

export function describeTrip(trip) {
  if (!trip) return null

  const destination = destinations.find(({ id }) => id === trip.destination)
  const date = new Date(`${trip.date}T00:00:00Z`)
  if (!destination || !durations.includes(trip.hours) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(trip.time) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(trip.date) ||
    Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== trip.date) return null

  const [hour, minute] = trip.time.split(':').map(Number)
  const startMinutes = hour * 60 + minute
  const endMinutes = startMinutes + trip.hours * 60

  return {
    destination,
    date: dateLabel.format(date),
    period: `${trip.time} às ${departureLabel(trip.time, trip.hours)}`,
    duration: durationLabel(trip.hours),
    planning: trip.planning,
    lots: destination.lots.map(lot => {
      const [opens, closes] = lot.opening ?? [0, 24]
      const priceCents = lot.hourlyCents * trip.hours
      return {
        ...lot,
        mapLabel: lot.reservable ? 'B' : 'A',
        priceCents,
        price: formatPrice(priceCents),
        hourlyPrice: formatPrice(lot.hourlyCents),
        openForTrip: !lot.opening || (startMinutes >= opens * 60 && endMinutes <= closes * 60),
        hoursLabel: lot.opening ? `${clockTime(opens)} às ${clockTime(closes)}` : '24 horas',
      }
    }),
  }
}
