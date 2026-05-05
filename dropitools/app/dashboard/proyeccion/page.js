'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'

const fmt = n => '$' + Math.round(n || 0).toLocaleString('es-CO')
const fmtP = n => (Math.round(n * 1000) / 10) + '%'

function calcPrecio(p) {
  const base = p.mercancia + p.flete
  const devVal = base * p.devolucion / (1 - p.devolucion)
  const totalCostos = base + devVal
  const denom = 1 - p.gasto_admin - p.publicidad - p.ganancia - 0.004545 - 0.04772727
  const precio = denom > 0 ? totalCostos / denom : 0
  return { totalCostos, precio }
}

export default function ProyeccionPage() {
  const [userId, setUserId] = useState(null)
  const [products, setProducts] = useState([])
  const [selectedProd, setSelectedProd] = useState(null)
  const [form, setForm] = useState({ presupuesto: '', despacho: '0.8', cpa: '' })
  const [result, setResult] = useState(null)
  const [totalGastos, setTotalGastos] = useState(0)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserId(user.id)
      supabase.from('products').select('*').eq('user_id', user.id).order('created_at').then(({ data }) => { setProducts(data || []); if (data?.length) setSelectedProd(data[0].id) })
      supabase.from('gastos').select('*').eq('user_id', user.id).then(({ data }) => {
        if (data) { const t = data.reduce((acc, g) => acc + g.arriendo + g.nomina + g.shopify + g.internet + g.electricidad + g.mentoria, 0); setTotalGastos(t) }
      })
    })
  }, [])

  const calcular = () => {
    const prod = products.find(p => p.id === selectedProd)
    if (!prod) return
    const presup = +form.presupuesto, desp = +form.despacho, cpa = +form.cpa
    const efic = desp * (1 - prod.devolucion)
    const pedidosFb = cpa > 0 ? Math.round(presup / cpa) : 0
    const despachados = Math.round(pedidosFb * desp)
    const entregados = Math.round(pedidosFb * efic)
    const { precio } = calcPrecio(prod)
    const gananciaProd = precio * prod.ganancia
    const equilibrio = gananciaProd > 0 ? Math.ceil(totalGastos / gananciaProd) : 0
    const ingresos = entregados * prod.precio_establecido
    const costos = entregados * (prod.mercancia + prod.flete)
    const gananciaTotal = entregados * gananciaProd
    const roas = presup > 0 ? ingresos / presup : 0
    setResult({ pedidosFb, despachados, entregados, equilibrio, ingresos, costos, gananciaTotal, roas, efic, precio, gananciaProd })
  }

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>Proyección y punto de equilibrio</h1>
        <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>Calcula cuántos pedidos necesitas para cubrir gastos y generar ganancia</p>
      </div>

      {products.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text3)' }}><div style={{ fontSize: 14 }}>Primero agrega productos en la Calculadora</div></div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: '1.25rem' }}>Parámetros de proyección</div>
            <div className="grid2" style={{ gap: 12 }}>
              <div className="form-row" style={{ marginBottom: 0 }}>
                <label>Producto</label>
                <select value={selectedProd || ''} onChange={e => setSelectedProd(e.target.value)}>
                  {products.map(p => <option key={p.id} value={p.id}>{p.nombre} ({p.mes})</option>)}
                </select>
              </div>
              <div className="form-row" style={{ marginBottom: 0 }}>
                <label>Presupuesto publicidad ($)</label>
                <input type="number" value={form.presupuesto} onChange={e => setForm({ ...form, presupuesto: e.target.value })} placeholder="5000000" />
              </div>
              <div className="form-row" style={{ marginBottom: 0 }}>
                <label>% Despacho (0-1)</label>
                <input type="number" step="0.01" value={form.despacho} onChange={e => setForm({ ...form, despacho: e.target.value })} placeholder="0.8" />
              </div>
              <div className="form-row" style={{ marginBottom: 0 }}>
                <label>CPA Facebook ($)</label>
                <input type="number" value={form.cpa} onChange={e => setForm({ ...form, cpa: e.target.value })} placeholder="8947" />
              </div>
            </div>
            <button className="btn-primary" onClick={calcular} style={{ marginTop: '1.25rem', padding: '10px 24px' }}>Calcular proyección</button>
          </div>

          {result && (
            <div className="fade-in">
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text3)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 10 }}>Pedidos proyectados</div>
              <div className="grid4" style={{ marginBottom: '1.25rem' }}>
                <div className="metric-card"><div className="metric-label">Generados (Facebook)</div><div className="metric-val">{result.pedidosFb}</div></div>
                <div className="metric-card"><div className="metric-label">A despachar</div><div className="metric-val">{result.despachados}</div></div>
                <div className="metric-card"><div className="metric-label">A entregar</div><div className="metric-val">{result.entregados}</div></div>
                <div className="metric-card"><div className="metric-label">Eficiencia logística</div><div className="metric-val" style={{ fontSize: 18 }}>{fmtP(result.efic)}</div></div>
              </div>

              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text3)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 10 }}>Resultados financieros</div>
              <div className="grid4" style={{ marginBottom: '1.25rem' }}>
                <div className="metric-card"><div className="metric-label">Ingresos estimados</div><div className="metric-val" style={{ fontSize: 16 }}>{fmt(result.ingresos)}</div></div>
                <div className="metric-card"><div className="metric-label">Costos totales</div><div className="metric-val" style={{ fontSize: 16 }}>{fmt(result.costos)}</div></div>
                <div className="metric-card accent"><div className="metric-label">Ganancia estimada</div><div className="metric-val" style={{ fontSize: 16 }}>{fmt(result.gananciaTotal)}</div></div>
                <div className="metric-card"><div className="metric-label">ROAS</div><div className="metric-val" style={{ fontSize: 16 }}>{result.roas.toFixed(2)}x</div></div>
              </div>

              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text3)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 10 }}>Punto de equilibrio</div>
              <div className="grid2" style={{ gap: 12 }}>
                <div className="metric-card" style={{ background: 'var(--amber-bg)', border: '0.5px solid rgba(245,158,11,0.3)' }}>
                  <div className="metric-label" style={{ color: 'var(--amber)' }}>Pedidos para cubrir gastos admin</div>
                  <div className="metric-val" style={{ color: 'var(--amber)', fontSize: 28 }}>{result.equilibrio} pedidos</div>
                  <div style={{ fontSize: 12, color: 'var(--amber)', marginTop: 4, opacity: 0.8 }}>Ganancia por unidad: {fmt(result.gananciaProd)}</div>
                </div>
                <div className="metric-card">
                  <div className="metric-label">Total gastos admin registrados</div>
                  <div className="metric-val" style={{ fontSize: 20 }}>{fmt(totalGastos)}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>Registra más gastos en la pestaña Gastos</div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
