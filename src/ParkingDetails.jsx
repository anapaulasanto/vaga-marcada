import { Card } from '@radix-ui/themes'
import { SquareParking } from 'lucide-react'
import LotRules from './LotRules.jsx'

export default function ParkingDetails({ trip, lot, heading = lot.name }) {
  return (
    <Card className="vm-card">
      <h2 className="mb-4 flex items-center gap-2.5 text-lg font-extrabold tracking-tight">
        <SquareParking className="shrink-0 text-pine" size={22} aria-hidden="true" /> {heading}
      </h2>
      <dl className="grid grid-cols-2 gap-3 border-t border-line pt-4">
        <div>
          <dt className="text-sm font-semibold text-muted">Data e período</dt>
          <dd className="mt-1 text-sm font-bold sm:text-base"><span className="block">{trip.date}</span>{trip.period}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-muted">Total por {trip.duration}</dt>
          <dd className="mt-1 font-extrabold">{lot.price}</dd>
        </div>
      </dl>
      <LotRules lot={lot} />
    </Card>
  )
}
