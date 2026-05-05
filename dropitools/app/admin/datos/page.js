'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'

const fmt = n => '$' + Math.round(n || 0).toLocaleString('es-CO')

function calcPrecio(p) {
  const base = p.mercancia + p.flete
  const devVal = base * p.devolucion / (1 - p.devolucion)
  const totalCostos = base + devVal
  const denom = 1 - p.gasto_admin - p.publicidad - p.ganancia - 0.004545 - 0.04772727
  return denom > 0 ? totalCostos / denom : 0
}

export default function AdminDatosPage() {
  const [clients, setClients] = useState([])
  const [selected, setSelected] = useState(null)
  const [products, setProducts] = useState([])
  const [gastos, setGastos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('profiles').select('*').eq('role', 'client').order('created_at').then(({ data }) => {
      setClients(data || [])
      setLoading(false)
    })
  }, [])

  const selectClient = async (client) => {
    setSelected(client)
    const [{ data: prods }, { data: gsts }] = await Promise.all([
      supabase.from('products').select('*').eq('user_id', client.id).order('created_at'),
      supabase.from('gastos').select('*').eq('user_id', client.id)
    ])
    setProducts(prods || [])
    setGastos(gsts || [])
  }

  const totalGastos = gastos.reduce((a, g) => a + g.arriendo + g.nomina + g.shopify + g.internet + g.electricidad + g.mentoria, 0)

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>Datos de clientes</h1>
        <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>Visualiza la información de cada cliente</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '1.25rem', alignItems: 'start' }}>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', fontSize: 12, fontWeight: 500, color: 'var(--text3)', letterSpacing: '0.06em', textTransform: 'uppercase', borderBottom: '0.5px solid var(--border)' }}>Clientes</div>
          {loading ? <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>Cargando...</div> :
            clients.length === 0 ? <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>Sin clientes</div> :
            clients.map(c => (
              <div key={c.id} onClick={() => selectClient(c)}
                style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '0.5px solid var(--border)', background: selected?.id === c.id ? 'var(--accent-bg)' : 'transparent', transition: 'background 0.15s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--bg3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, color: selected?.id === c.id ? 'var(--accent2)' : 'var(--text2)', flexShrink: 0 }}>
                    {c.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: selected?.id === c.id ? 'var(--accent2)' : 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{c.active ? 'Activo' : 'Inactivo'}</div>
                  </div>
                </div>
              </div>
            ))
          }
        </div>

        <div>
          {!selected ? (
            <div className="card" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text3)' }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>👈</div>
              <div style={{ fontSize: 14 }}>Selecciona un cliente para ver sus datos</div>
            </div>
          ) : (
            <div className="fade-in">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1.25rem' }}>
                <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--accent-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600, color: 'var(--accent2)' }}>
                  {selected.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 600 }}>{selected.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>Registrado {new Date(selected.created_at).toLocaleDateString('es-CO')}</div>
                </div>
                <span className={`badge ${selected.active ? 'badge-green' : 'badge-red'}`} style={{ marginLeft: 'auto' }}>{selected.active ? 'Activo' : 'Inactivo'}</span>
              </div>

              <div className="grid4" style={{ marginBottom: '1.25rem' }}>
                <div className="metric-card"><div className="metric-label">Productos</div><div className="metric-val">{products.length}</div></div>
                <div className="metric-card accent"><div className="metric-label">Total gastos</div><div className="metric-val" style={{ fontSize: 16 }}>{fmt(totalGastos)}</div></div>
              </div>

              {products.length > 0 && (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div style={{ padding: '12px 16px', fontSize: 12, fontWeight: 500, color: 'var(--text3)', letterSpacing: '0.06em', textTransform: 'uppercase', borderBottom: '0.5px solid var(--border)' }}>Productos</div>
                  <div style={{ overflowX: 'auto' }}>
                    <table>
                      <thead><tr><th>Mes</th><th>Producto</th><th>Mercancía</th><th>Flete</th><th>Publicidad</th><th>Precio sugerido</th><th>Precio final</th></tr></thead>
                      <tbody>
                        {products.map(p => (
                          <tr key={p.id}>
                            <td><span className="badge badge-accent">{p.mes}</span></td>
                            <td style={{ fontWeight: 500 }}>{p.nombre}</td>
                            <td style={{ fontFamily: 'DM Mono', fontSize: 13 }}>{fmt(p.mercancia)}</td>
                            <td style={{ fontFamily: 'DM Mono', fontSize: 13 }}>{fmt(p.flete)}</td>
                            <td>{Math.round(p.publicidad * 100)}%</td>
                            <td style={{ fontFamily: 'DM Mono', fontSize: 13, color: 'var(--accent2)', fontWeight: 600 }}>{fmt(calcPrecio(p))}</td>
                            <td style={{ fontFamily: 'DM Mono', fontSize: 13, fontWeight: 600 }}>{fmt(p.precio_establecido)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {gastos.length > 0 && (
                <div className="card" style={{ padding: 0, overflow: 'hidden', marginTop: '1rem' }}>
                  <div style={{ padding: '12px 16px', fontSize: 12, fontWeight: 500, color: 'var(--text3)', letterSpacing: '0.06em', textTransform: 'uppercase', borderBottom: '0.5px solid var(--border)' }}>Gastos por mes</div>
                  <div style={{ overflowX: 'auto' }}>
                    <table>
                      <thead><tr><th>Mes</th><th>Arriendo</th><th>Nómina</th><th>Shopify</th><th>Internet</th><th>Electricidad</th><th>Mentoría</th><th>Total</th></tr></thead>
                      <tbody>
                        {gastos.map(g => {
                          const t = g.arriendo + g.nomina + g.shopify + g.internet + g.electricidad + g.mentoria
                          return (
                            <tr key={g.id}>
                              <td><span className="badge badge-amber">{g.mes}</span></td>
                              <td style={{ fontFamily: 'DM Mono', fontSize: 13 }}>{fmt(g.arriendo)}</td>
                              <td style={{ fontFamily: 'DM Mono', fontSize: 13 }}>{fmt(g.nomina)}</td>
                              <td style={{ fontFamily: 'DM Mono', fontSize: 13 }}>{fmt(g.shopify)}</td>
                              <td style={{ fontFamily: 'DM Mono', fontSize: 13 }}>{fmt(g.internet)}</td>
                              <td style={{ fontFamily: 'DM Mono', fontSize: 13 }}>{fmt(g.electricidad)}</td>
                              <td style={{ fontFamily: 'DM Mono', fontSize: 13 }}>{fmt(g.mentoria)}</td>
                              <td style={{ fontFamily: 'DM Mono', fontSize: 13, fontWeight: 600, color: 'var(--accent2)' }}>{fmt(t)}</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
