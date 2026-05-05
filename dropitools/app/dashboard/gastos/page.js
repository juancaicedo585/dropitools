'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'

const fmt = n => '$' + Math.round(n || 0).toLocaleString('es-CO')
const MESES = ['Octubre','Noviembre','Diciembre','Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre']
const CONCEPTOS = [
  { key: 'arriendo', label: 'Arriendo', icon: '🏠' },
  { key: 'nomina', label: 'Nómina', icon: '👥' },
  { key: 'shopify', label: 'Shopify', icon: '🛒' },
  { key: 'internet', label: 'Internet', icon: '🌐' },
  { key: 'electricidad', label: 'Electricidad', icon: '⚡' },
  { key: 'mentoria', label: 'Mentoría', icon: '🎓' },
]

export default function GastosPage() {
  const [userId, setUserId] = useState(null)
  const [mes, setMes] = useState('Octubre')
  const [gastos, setGastos] = useState({ arriendo: 0, nomina: 0, shopify: 0, internet: 0, electricidad: 0, mentoria: 0 })
  const [gastoId, setGastoId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => { setUserId(user.id); loadGastos(user.id, mes) })
  }, [])

  const loadGastos = async (uid, m) => {
    const { data } = await supabase.from('gastos').select('*').eq('user_id', uid).eq('mes', m).single()
    if (data) { setGastos({ arriendo: data.arriendo, nomina: data.nomina, shopify: data.shopify, internet: data.internet, electricidad: data.electricidad, mentoria: data.mentoria }); setGastoId(data.id) }
    else { setGastos({ arriendo: 0, nomina: 0, shopify: 0, internet: 0, electricidad: 0, mentoria: 0 }); setGastoId(null) }
  }

  const changeMes = (m) => { setMes(m); if (userId) loadGastos(userId, m) }

  const saveGastos = async () => {
    setSaving(true)
    const payload = { ...gastos, user_id: userId, mes }
    if (gastoId) await supabase.from('gastos').update(payload).eq('id', gastoId)
    else { const { data } = await supabase.from('gastos').insert([payload]).select(); if (data) setGastoId(data[0].id) }
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000)
  }

  const total = Object.values(gastos).reduce((a, b) => a + (Number(b) || 0), 0)

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>Gastos administrativos</h1>
        <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>Registra tus gastos fijos mensuales</p>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: '1.5rem', alignItems: 'center' }}>
        <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 500 }}>Mes:</div>
        <select value={mes} onChange={e => changeMes(e.target.value)} style={{ width: 160 }}>
          {MESES.map(m => <option key={m}>{m}</option>)}
        </select>
      </div>

      <div className="grid2" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
        {CONCEPTOS.map(c => (
          <div key={c.key} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ fontSize: 22, width: 40, height: 40, background: 'var(--bg3)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 500, marginBottom: 6 }}>{c.label}</div>
              <input type="number" value={gastos[c.key] || ''} onChange={e => setGastos({ ...gastos, [c.key]: e.target.value })} placeholder="0" style={{ padding: '7px 10px', fontSize: 14 }} />
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div className="metric-card accent" style={{ flex: 1, minWidth: 200 }}>
          <div className="metric-label">Total gastos — {mes}</div>
          <div className="metric-val">{fmt(total)}</div>
        </div>
        <button className="btn-primary" onClick={saveGastos} disabled={saving} style={{ padding: '11px 24px', fontSize: 15 }}>
          {saved ? '✓ Guardado' : saving ? 'Guardando...' : 'Guardar gastos'}
        </button>
      </div>
    </div>
  )
}
