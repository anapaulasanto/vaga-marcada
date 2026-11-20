// Adaptado de CardRouteOptions do Rota Segura: lista de opções com seleção por callback.
export const parkingLots = [
  { id: 'a', name: 'Estacionamento A', price: 'R$ 12,00', reservable: false },
  { id: 'b', name: 'Estacionamento B', price: 'R$ 15,00', reservable: true },
]

export default function ParkingOptions({ options, onSelect }) {
  return <>
    <h1>Onde estacionar?</h1>
    <p>Até 3 minutos a pé da consulta · 13h40 às 15h40</p>
    {options.map(lot => <article key={lot.id}>
      <h2>{lot.name}</h2>
      <p>{lot.reservable ? 'Com reserva antecipada' : 'Por ordem de chegada'}</p>
      <p><strong>{lot.price}</strong> pelas 2 horas</p>
      <button onClick={() => onSelect(lot)}>{lot.reservable ? 'Solicitar reserva' : 'Ver como chegar'}</button>
    </article>)}
  </>
}
