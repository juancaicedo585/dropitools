'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'

const fmt = n => '$' + Math.round(n || 0).toLocaleString('es-CO')

export default function PublicidadPage() {
  const [userId, setUserId] = useState(null)
  const [products, setProducts] = useState([])
  const [selectedProd, setSelectedProd] = useState(null)
  const [dias, setDias] = useState(Array(31).fill(''))
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserId(user.id)
      supabase.from('products').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).then(({ data }) => {
        setProducts(data || [])
        if (data?.length) { setSelectedProd(data[0].id); loadDias(user.id, data[0].id) }
      })
    })
  }, [])

  const loadDias = async (uid, pid) => {
    const { data } = await supabase.from('publicidad').select('*').eq('user_id', uid).eq('product_id', pid).order('dia')
    const arr = Array(31).fill('')
    if (data) data.forEach(d => { arr[d.dia - 1] = d.valor })
    setDias(arr)
  }

  const changeProd = (pid) => { setSelectedProd(pid); loadDias(userId, pid) }

  const saveDias = async () => {
    if (!selectedProd) return
    setSaving(true)
    await supabase.from('publicidad').delete().eq('user_id', userId).eq('product_id', selectedProd)
    const rows = dias.map((v, i) => v ? { user_id: userId, product_id: selectedProd, dia: i + 1, valor: +v } : null).filter(Boolean)
    if (rows.length) await supabase.from('publicidad').insert(rows)
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000)
  }

  const total = dias.reduce((a, b) => a + (Number(b) || 0), 0)
  const diasInvertidos = dias.filter(d => d && Number(d) > 0).length

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>Inversión en publicidad</h1>
        <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>Registra tu inversión publicitaria día a día</p>
      </div>

      {products.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text3)' }}>
          <div style={{ fontSize: 14 }}>Primero agrega productos en la Calculadora</div>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 12, marginBottom: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 500 }}>Producto:</div>
            <select value={selectedProd || ''} onChange={e => changeProd(e.target.value)} style={{ width: 220 }}>
              {products.map(p => <option key={p.id} value={p.id}>{p.nombre} ({p.mes})</option>)}
            </select>
          </div>

          <div className="grid4" style={{ marginBottom: '1.5rem' }}>
            <div className="metric-card accent"><div className="metric-label">Total invertido</div><div className="metric-val" style={{ fontSize: 18 }}>{fmt(total)}</div></div>
            <div className="metric-card"><div className="metric-label">Días con inversión</div><div className="metric-val" style={{ fontSize: 18 }}>{diasInvertidos}</div></div>
            <div className="metric-card"><div className="metric-label">Promedio diario</div><div className="metric-val" style={{ fontSize: 18 }}>{diasInvertidos > 0 ? fmt(total / diasInvertidos) : '$0'}</div></div>
          </div>

          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', marginBottom: '1rem' }}>Inversión por día (en pesos COP)</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 8 }}>
              {dias.map((val, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 500, letterSpacing: '0.04em' }}>DÍA {i + 1}</div>
                  <input type="number" value={val} onChange={e => { const n = [...dias]; n[i] = e.target.value; setDias(n) }} placeholder="0" style={{ padding: '7px 8px', fontSize: 13, textAlign: 'right' }} />
                </div>
              ))}
            </div>
          </div>

          <button className="btn-primary" onClick={saveDias} disabled={saving} style={{ padding: '11px 24px', fontSize: 15 }}>
            {saved ? '✓ Guardado' : saving ? 'Guardando...' : 'Guardar inversión'}
          </button>
        </>
      )}
    </div>
  )
}
