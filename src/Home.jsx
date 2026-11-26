import { useRef, useState } from 'react'
import { Card } from '@radix-ui/themes'
import { CalendarCheck, Clock3, ListChecks, MapPin, Search, Ticket } from 'lucide-react'
import { buffers, centerDestination, describeTrip, durationLabel, durations, fortalezaNow, isCenterSearch, isPast, parkingSuggestion } from './trip.js'
import { Action } from './ui.jsx'

const steps = [
  { icon: MapPin, label: 'Informe seu destino', text: 'Escolha onde vai e por quanto tempo precisa estacionar.' },
  { icon: ListChecks, label: 'Compare as opções', text: 'Veja o preço total, a caminhada e como funciona a entrada.' },
  { icon: CalendarCheck, label: 'Acompanhe sua reserva', text: 'Após o aceite, simule o pagamento para receber o código de entrada.' },
]

const reservationMessages = {
  confirmed: 'Você tem uma vaga confirmada',
  pending: 'Você tem um pedido aguardando confirmação',
  awaiting_payment: 'Você tem um pagamento pendente',
}

export default function Home({ savedSearch, reservation, onSearch }) {
  const now = fortalezaNow()
  const savedPlan = savedSearch?.planning
  const [mode, setMode] = useState(savedSearch?.mode ?? 'now')
  const [query, setQuery] = useState(savedSearch?.destination === centerDestination.id ? centerDestination.name : '')
  const [period, setPeriod] = useState({
    date: savedPlan?.date ?? savedSearch?.date ?? now.date,
    time: savedPlan?.time ?? '',
    buffer: savedPlan?.buffer ?? 10,
  })
  const [error, setError] = useState('')
  const queryInput = useRef(null)
  const timeInput = useRef(null)
  const destination = isCenterSearch(query) ? centerDestination.id : ''
  const suggested = parkingSuggestion(destination, period.date, period.time, period.buffer)

  function updatePreview(event) {
    const data = new FormData(event.currentTarget)
    setPeriod(previous => ({
      date: data.get('date') ?? previous.date,
      time: data.get('time') ?? previous.time,
      buffer: Number(data.get('buffer') ?? previous.buffer),
    }))
    if (error) setError('')
  }

  function updateQuery(value) {
    setQuery(value)
    setError('')
  }

  function submitSearch(event) {
    event.preventDefault()
    const now = fortalezaNow()
    if (!destination) {
      setError('Digite Centro ou toque na busca recente para continuar.')
      queryInput.current.focus()
      return
    }
    const data = new FormData(event.currentTarget)
    const planning = mode === 'plan'
      ? { date: data.get('date'), time: data.get('time'), buffer: Number(data.get('buffer')) }
      : null
    const start = planning ? parkingSuggestion(destination, planning.date, planning.time, planning.buffer) : now
    if (!start || isPast(start.date, start.time, now)) {
      setError('Escolha um compromisso com tempo para estacionar ou use “Estacionar agora”.')
      timeInput.current?.focus()
      return
    }
    const search = { ...start, destination, mode, hours: Number(data.get('hours')), planning }
    if (describeTrip(search)) onSearch(search)
    else {
      setError('Confira a data e o horário para continuar.')
    }
  }

  return (
    <div className="grid gap-5 sm:gap-7">
      {reservation && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-bold text-pine">
            <Ticket size={19} aria-hidden="true" />
            {reservationMessages[reservation.status] ?? 'Você tem uma reserva recente'}
          </p>
          <div className="w-full sm:w-auto">
            <Action to="/reserva" appearance="secondary">Minha vaga</Action>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_1.05fr] lg:gap-6">
        <section className="home-hero">
          <div className="relative z-10 px-5 py-6 sm:px-8 sm:py-9">
            <h1 tabIndex={-1} className="max-w-[14ch] text-[clamp(1.9rem,5.5vw,3.75rem)] leading-[1.03] font-extrabold tracking-[-.055em] text-white">
              Encontre uma vaga perto do seu destino.
            </h1>
            <p className="mt-3 max-w-[33ch] text-sm leading-relaxed font-semibold text-[#edf4e8] sm:mt-5 sm:text-base">
              Compare vagas e planeje a chegada com tempo para caminhar até seu compromisso.
            </p>
          </div>
        </section>

        <Card className="vm-card">
          <form onSubmit={submitSearch} onInput={updatePreview} aria-labelledby="search-title" className="grid gap-4">
            <div>
              <h2 id="search-title" className="text-xl font-extrabold tracking-tight">Buscar estacionamento</h2>
            </div>

            <div className="grid min-w-0 gap-1.5">
              <label htmlFor="destination" className="text-sm font-extrabold">Onde você precisa chegar?</label>
              <div className="relative">
                <MapPin size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-pine" />
                <input id="destination" ref={queryInput} type="search" className="trip-input pl-10" placeholder="Digite um local ou endereço"
                  value={query} onChange={event => updateQuery(event.target.value)} autoComplete="off" />
              </div>
              {!destination && (
                <div className="mt-1 grid gap-1">
                  <p id="recent-search-label" className="text-xs font-bold text-muted">Busca recente</p>
                  <button type="button" aria-describedby="recent-search-label"
                    className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line px-3 py-2 text-left hover:bg-mist"
                    onClick={() => {
                      updateQuery(centerDestination.name)
                      queryInput.current.focus()
                    }}>
                    <Clock3 size={18} aria-hidden="true" className="shrink-0 text-pine" />
                    <span className="text-sm leading-tight">
                      <strong>{centerDestination.name}</strong>
                      <span className="block text-xs text-muted">{centerDestination.street} · Fortaleza</span>
                    </span>
                  </button>
                </div>
              )}
            </div>

            <fieldset>
              <legend className="mb-1.5 text-sm font-extrabold">Quando você vai estacionar?</legend>
              <div className="grid grid-cols-2 gap-2">
                {[['now', 'Estacionar agora', Clock3], ['plan', 'Planejar horário', CalendarCheck]].map(([id, label, Icon]) => (
                  <label key={id} className="flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line p-2 text-center text-xs font-extrabold has-checked:border-pine has-checked:bg-mist has-focus-visible:outline-2 has-focus-visible:outline-pine sm:text-sm">
                    <input type="radio" name="mode" value={id} checked={mode === id} onChange={() => setMode(id)} className="sr-only" />
                    <Icon size={17} className="shrink-0 text-pine" aria-hidden="true" /> {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset hidden={mode === 'now'} disabled={mode === 'now'}>
              <legend className="sr-only">Detalhes do planejamento</legend>
              <div className="grid gap-3">
                <div className="grid gap-3 min-[360px]:grid-cols-2">
                  <div className="grid min-w-0 gap-1.5">
                    <label htmlFor="trip-date" className="text-sm font-extrabold">Data</label>
                    <input id="trip-date" name="date" type="date" className="trip-input" required min={now.date} defaultValue={period.date} />
                  </div>
                  <div className="grid min-w-0 gap-1.5">
                    <label htmlFor="trip-time" className="text-sm font-extrabold">Hora do compromisso</label>
                    <input id="trip-time" ref={timeInput} name="time" type="time" className="trip-input" required defaultValue={period.time} />
                  </div>
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="trip-buffer" className="text-sm font-extrabold">Folga além da caminhada</label>
                  <select id="trip-buffer" name="buffer" className="trip-input" defaultValue={period.buffer}>
                    {buffers.map(buffer => <option key={buffer} value={buffer}>{buffer ? `${buffer} min` : 'Sem folga extra'}</option>)}
                  </select>
                </div>
              </div>
            </fieldset>
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-800">{error}</p>}

            <div className="grid gap-1.5">
              <label htmlFor="trip-duration" className="text-sm font-extrabold">Tempo de permanência</label>
              <select id="trip-duration" name="hours" className="trip-input" defaultValue={savedSearch?.hours ?? 2}>
                {durations.map(hours => <option key={hours} value={hours}>{durationLabel(hours)}</option>)}
              </select>
            </div>

            <p className="rounded-xl bg-mist p-3 text-sm leading-relaxed font-semibold text-pine" aria-live="polite">
              {mode === 'now' ? 'O período começa no horário em que você fizer a busca.'
                : suggested ? `Chegada sugerida ao estacionamento às ${suggested.time}${suggested.date !== period.date ? ' do dia anterior' : ''}. A sugestão inclui a caminhada e sua folga.`
                : 'Informe o horário para calcular quando estacionar.'}
            </p>

            <Action type="submit"><Search size={19} aria-hidden="true" /> Comparar estacionamentos</Action>
          </form>
        </Card>
      </div>

      <section aria-labelledby="how-title" className="rounded-3xl border border-line bg-white px-4 py-5 sm:px-6">
        <h2 id="how-title" className="mb-4 text-lg font-extrabold tracking-tight">Como funciona</h2>
        <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
          {steps.map(({ icon: Icon, label, text }) => (
            <li key={label} className="flex items-start gap-3">
              <span className="icon-tile"><Icon size={20} aria-hidden="true" /></span>
              <div>
                <h3 className="text-sm font-extrabold">{label}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
