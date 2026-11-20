import { useState } from 'react'
import { HashRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import ParkingOptions, { parkingLots } from './ParkingOptions'

const storageKey = 'vaga-marcada.demo.v1'

function readStatus() {
  try {
    const value = sessionStorage.getItem(storageKey)
    return ['pending', 'confirmed'].includes(value) ? value : null
  } catch {
    return null
  }
}

function Demo() {
  const navigate = useNavigate()
  const [status, setStatus] = useState(readStatus)

  function updateStatus(value) {
    setStatus(value)
    try {
      if (value) sessionStorage.setItem(storageKey, value)
      else sessionStorage.removeItem(storageKey)
    } catch {
      // A demonstração também funciona com armazenamento desativado.
    }
  }

  function selectLot(lot) {
    if (!lot.reservable) return navigate('/chegada')
    if (!status) updateStatus('pending')
    navigate('/reserva')
  }

  function restart() {
    updateStatus(null)
    navigate('/', { replace: true })
  }

  return <main>
    <header><span className="mark" aria-hidden="true">P</span> Vaga Marcada</header>
    <aside>Demonstração · Locais e reservas simulados</aside>
    <Routes>
      <Route path="/" element={<>
        <h1>Planeje sua chegada</h1>
        <p>Consulta às 14h no Centro de Fortaleza.</p>
        <article><h2>Rua Senador Pompeu</h2><p>Período de estacionamento</p><strong>13h40 às 15h40</strong></article>
        <Link className="action" to="/opcoes">Ver estacionamentos</Link>
        {status && <Link to="/reserva">Acompanhar minha reserva</Link>}
      </>}/>
      <Route path="/opcoes" element={<ParkingOptions options={parkingLots} onSelect={selectLot}/>}/>
      <Route path="/chegada" element={<>
        <h1>Estacionamento A</h1><article><h2>Entrada por ordem de chegada</h2>
        <p>Entre pela Rua Senador Pompeu e consulte o atendente na entrada. A disponibilidade é verificada na hora.</p>
        <strong>R$ 12,00 pelas 2 horas</strong></article><Link to="/opcoes">Voltar às opções</Link>
      </>}/>
      <Route path="/reserva" element={status ? <>
        <h1 aria-live="polite">{status === 'pending' ? 'Aguardando confirmação' : 'Vaga confirmada'}</h1>
        <article><h2>Estacionamento B</h2><p>13h40 às 15h40</p><strong>R$ 15,00 no total</strong></article>
        {status === 'pending' ? <>
          <p>O pedido está aguardando o aceite do estacionamento.</p>
          <button onClick={() => updateStatus('confirmed')}>Simular aceite do estacionamento</button>
        </> : <article className="ticket"><h2>Ao chegar</h2>
          <p>Entre pelo portão azul na Rua Senador Pompeu. Mostre o código ao atendente para ele indicar sua vaga.</p>
          <strong className="code">VM-204</strong></article>}
        <button className="secondary" onClick={restart}>Reiniciar demonstração</button>
      </> : <Navigate replace to="/"/>}/>
      <Route path="*" element={<Navigate replace to="/"/>}/>
    </Routes>
  </main>
}

export default function App() {
  return <HashRouter><Demo/></HashRouter>
}
