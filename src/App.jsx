import { useEffect, useRef, useState } from 'react'
import { Card } from '@radix-ui/themes'
import { Clock3, MapPin, SquareParking } from 'lucide-react'
import { HashRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { changeReservationStatus, createReservation, currentReservation, extendReservation, initialState, isActive, readDemo, simulatePayment, writeDemo } from './demoReservation.js'
import Home from './Home.jsx'
import ParkingDetails from './ParkingDetails.jsx'
import ParkingOptions from './ParkingOptions.jsx'
import Payment from './Payment.jsx'
import Reservation from './Reservation.jsx'
import RouteAction from './RouteAction.jsx'
import { describeTrip, fortalezaNow, isPast, shiftTime } from './trip.js'
import { Action, BackLink, PageTitle } from './ui.jsx'

function Arrival({ trip }) {
  const lot = trip.lots.find(lot => !lot.reservable)
  return (
    <section className="mx-auto max-w-xl">
      <BackLink to="/opcoes">Voltar às opções</BackLink>
      <PageTitle>{lot.name}</PageTitle>
      <p className="mt-3 flex items-center gap-2 font-bold text-pine">
        <Clock3 size={19} aria-hidden="true" /> Entrada por ordem de chegada
      </p>
      <div className="mt-6 grid gap-4">
        <Card className="vm-card">
          <div className="flex items-start gap-3">
            <span className="icon-tile"><MapPin size={21} aria-hidden="true" /></span>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">{trip.destination.street}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Consulte o atendente na entrada. Ele verifica na hora se há vagas disponíveis.
              </p>
            </div>
          </div>
          <RouteAction street={trip.destination.street} />
        </Card>
        <ParkingDetails trip={trip} lot={lot} heading="Resumo do estacionamento" />
        <Card className="vm-card grid gap-2">
          <h2 className="text-lg font-extrabold">Encontrou o estacionamento lotado?</h2>
          <p className="text-sm leading-relaxed text-muted">Volte à comparação para ver as alternativas para o seu destino.</p>
          <Action to="/opcoes" appearance="secondary">Ver outra opção</Action>
        </Card>
      </div>
    </section>
  )
}

function Demo() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const main = useRef(null)
  const [demo, setDemo] = useState(readDemo)
  const [clock, setClock] = useState(Date.now)
  const { search } = demo
  const reservation = currentReservation(demo.reservation, clock)
  const trip = describeTrip(search)
  const bookedTrip = describeTrip(reservation?.trip)
  const reservationStatus = pathname === '/reserva' || pathname === '/pagamento' ? reservation?.status : null
  const hasReservation = isActive(reservation)
  const reservationMatchesSearch = hasReservation && ['destination', 'date', 'time', 'hours']
    .every(field => reservation.trip[field] === search?.[field])
  const reservableLot = trip?.lots.find(lot => lot.reservable)
  const bookingDeadline = reservableLot && shiftTime(search.date, search.time, reservableLot.graceMinutes)
  const bookingClosed = bookingDeadline && isPast(bookingDeadline.date, bookingDeadline.time, fortalezaNow(clock))

  useEffect(() => {
    window.scrollTo(0, 0)
    main.current?.querySelector('h1')?.focus({ preventScroll: true })
  }, [pathname, reservationStatus])

  useEffect(() => {
    writeDemo(demo)
  }, [demo])

  useEffect(() => {
    function updateClock() {
      setClock(Date.now())
    }
    const polling = window.setInterval(updateClock, 15000)
    const deadline = ['pending', 'awaiting_payment'].includes(demo.reservation?.status)
      ? window.setTimeout(updateClock, Math.max(0, demo.reservation.expiresAt - Date.now()))
      : undefined
    window.addEventListener('focus', updateClock)
    return () => {
      window.clearInterval(polling)
      window.clearTimeout(deadline)
      window.removeEventListener('focus', updateClock)
    }
  }, [demo.reservation])

  function submitSearch(fields) {
    setClock(Date.now())
    setDemo({ search: fields, reservation: currentReservation(demo.reservation) })
    navigate('/opcoes')
  }

  function selectLot(lot) {
    if (!lot.openForTrip) return
    if (!lot.reservable) return navigate('/chegada')
    const latest = currentReservation(demo.reservation)
    if (!isActive(latest)) {
      if (isPast(bookingDeadline.date, bookingDeadline.time)) {
        setClock(Date.now())
        return
      }
      setDemo({ search, reservation: createReservation(search) })
    }
    navigate('/reserva')
  }

  function updateReservation(update) {
    const now = Date.now()
    setClock(now)
    setDemo(current => ({ ...current, reservation: update(current.reservation, now) }))
  }

  function changeStatus(status) {
    updateReservation((current, now) => changeReservationStatus(current, status, now))
    if (status === 'awaiting_payment') navigate('/pagamento')
  }

  function pay(method, approved) {
    updateReservation((current, now) => simulatePayment(current, method, approved, now))
  }

  function extend(hours) {
    updateReservation((current, now) => extendReservation(current, hours, now))
  }

  function alternatives() {
    const previousTrip = reservation.trip
    const fields = isPast(previousTrip.date, previousTrip.time)
      ? { ...previousTrip, ...fortalezaNow(), mode: 'now', planning: null }
      : previousTrip
    submitSearch(fields)
  }

  function restart() {
    setDemo(initialState)
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-white">
        <div className="mx-auto max-w-280 px-4 py-3 sm:px-7 sm:py-4">
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl font-extrabold tracking-[-.045em] whitespace-nowrap sm:gap-2.5 sm:text-lg">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-pine text-lime min-[360px]:size-9 sm:size-10">
              <SquareParking size={23} aria-hidden="true" />
            </span>
            Vaga Marcada
          </Link>
        </div>
      </header>

      <main ref={main} className="mx-auto w-full max-w-280 flex-1 px-4 pt-5 pb-7 sm:px-7 sm:pt-9 sm:pb-11">
        <Routes>
          <Route path="/" element={<Home savedSearch={search} reservation={reservation} onSearch={submitSearch} />} />
          <Route path="/opcoes" element={trip
            ? <ParkingOptions trip={trip} onSelect={selectLot} hasReservation={hasReservation}
                reservationMatchesSearch={reservationMatchesSearch} bookingClosed={bookingClosed} />
            : <Navigate replace to="/" />} />
          <Route path="/chegada" element={trip ? <Arrival trip={trip} /> : <Navigate replace to="/" />} />
          <Route path="/pagamento" element={bookedTrip && reservation.status === 'awaiting_payment'
            ? <Payment key={reservation.code} trip={bookedTrip} reservation={reservation} onPay={pay} />
            : <Navigate replace to={bookedTrip ? '/reserva' : '/'} />} />
          <Route path="/reserva" element={bookedTrip
            ? <Reservation key={reservation.code} trip={bookedTrip} reservation={reservation} hasSearch={Boolean(trip)}
                onStatus={changeStatus} onExtend={extend} onAlternatives={alternatives} onRestart={restart} />
            : <Navigate replace to="/" />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </main>

      <footer className="mx-auto w-full max-w-280 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-7">
        <p className="border-t border-line pt-4 text-center text-xs font-semibold text-muted">
          Locais e reservas simulados. Sem cobranças reais.
        </p>
      </footer>
    </div>
  )
}

export default function App() {
  return <HashRouter><Demo /></HashRouter>
}
