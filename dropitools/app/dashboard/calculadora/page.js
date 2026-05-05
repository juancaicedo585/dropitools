'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'

function fmt(n) { return isNaN(n) || !isFinite(n) ? '$0' : '$' + Math.round(n).toLocaleString('es-CO') }
function fmtP(n) { return (Math.round(n * 1000) / 10) + '%' }

function calcPrecio(p) {
  const base = p.mercancia + p.flete
  const devVal = base * p.devolucion / (1 - p.devolucion)
  const totalCostos = base + devVal
  const denom = 1 - p.gasto_admin - p.publicidad - p.ganancia - 0.004545 - 0.04772727
  const precio = denom > 0 ? totalCostos / denom : 0
  return { totalCostos, precio, devVal }
}

export default function CalculadoraPage() {
  const [products, setProducts] = useState([])
  const [userId, setUserId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ mes: '', id_dropi: '', nombre: '', mercancia: '', flete: '', devolucion: '0.2', gasto_admin: '0.1', publicidad: '0.2', ganancia: '0.15', precio_establecido: '' })

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserId(user.id)
      supabase.from('products').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).then(({ data }) => setProducts(data || []))
    })
  }, [])

  const preview = form.mercancia && form.flete ? calcPrecio({ mercancia: +form.mercancia, flete: +form.flete, devolucion: +form.devolucion, gasto_admin: +form.gasto_admin, publicidad: +form.publicidad, ganancia: +form.ganancia }) : null

  const saveProduct = async () => {
    if (!form.nombre || !form.mercancia) return
    setSaving(true)
    const { data } = await supabase.from('products').insert([{ ...form, user_id: userId, mercancia: +form.mercancia, flete: +form.flete, devolucion: +form.devolucion, gasto_admin: +form.gasto_admin, publicidad: +form.publicidad, ganancia: +form.ganancia, precio_establecido: +form.precio_establecido }]).select()
    if (data) setProducts([data[0], ...products])
    setShowForm(false)
    setForm({ mes: '', id_dropi: '', nombre: '', mercancia: '', flete: '', devolucion: '0.2', gasto_admin: '0.1', publicidad: '0.2', ganancia: '0.15', precio_establecido: '' })
    setSaving(false)
  }

  const deleteProduct = async (id) => {
    await supabase.from('products').delete().eq('id', id)
    setProducts(products.filter(p => p.id !== id))
  }

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>Calculadora de precios</h1>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>Calcula el precio óptimo de venta para tus productos</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>+ Nuevo producto</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: '1.25rem' }}>Agregar producto</div>
          <div className="grid2" style={{ gap: 12 }}>
            {[['mes','Mes','Octubre'],['id_dropi','ID Dropi','123456'],['nombre','Nombre del producto','Cafetera'],['mercancia','Mercancía ($)','10000'],['flete','Flete ($)','19000'],['precio_establecido','Precio establecido ($)','69900'],['devolucion','% Devolución (0-1)','0.2'],['gasto_admin','% Gasto admin (0-1)','0.1'],['publicidad','% Publicidad (0-1)','0.2'],['ganancia','% Ganancia (0-1)','0.15']].map(([key, label, ph]) => (
              <div className="form-row" key={key} style={{ marginBottom: 0 }}>
                <label>{label}</label>
                <input value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={ph} type={['mercancia','flete','devolucion','gasto_admin','publicidad','ganancia','precio_establecido'].includes(key) ? 'number' : 'text'} step="any" />
              </div>
            ))}
          </div>

          {preview && (
            <div className="grid4" style={{ marginTop: '1.25rem' }}>
              <div className="metric-card"><div className="metric-label">Total costos</div><div className="metric-val" style={{ fontSize: 16 }}>{fmt(preview.totalCostos)}</div></div>
              <div className="metric-card accent"><div className="metric-label">Precio sugerido</div><div className="metric-val" style={{ fontSize: 16 }}>{fmt(preview.precio)}</div></div>
              <div className="metric-card"><div className="metric-label">Oferta x2</div><div className="metric-val" style={{ fontSize: 16 }}>{fmt(preview.precio * 2)}</div></div>
              <div className="metric-card"><div className="metric-label">Oferta x3</div><div className="metric-val" style={{ fontSize: 16 }}>{fmt(preview.precio * 3)}</div></div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: '1.25rem' }}>
            <button className="btn-primary" onClick={saveProduct} disabled={saving}>{saving ? 'Guardando...' : 'Guardar producto'}</button>
            <button onClick={() => setShowForm(false)}>Cancelar</button>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text3)' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>📦</div>
            <div style={{ fontSize: 15, marginBottom: 6 }}>Sin productos aún</div>
            <div style={{ fontSize: 13 }}>Agrega tu primer producto con el botón de arriba</div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr><th>Mes</th><th>Producto</th><th>Costo base</th><th>Devolución</th><th>Publicidad</th><th>Ganancia</th><th>Precio sugerido</th><th>Precio final</th><th></th></tr>
              </thead>
              <tbody>
                {products.map(p => {
                  const r = calcPrecio(p)
                  return (
                    <tr key={p.id}>
                      <td><span className="badge badge-accent">{p.mes}</span></td>
                      <td style={{ fontWeight: 500 }}>{p.nombre}</td>
                      <td style={{ fontFamily: 'DM Mono', fontSize: 13 }}>{fmt(p.mercancia + p.flete)}</td>
                      <td>{fmtP(p.devolucion)}</td>
                      <td>{fmtP(p.publicidad)}</td>
                      <td>{fmtP(p.ganancia)}</td>
                      <td style={{ fontFamily: 'DM Mono', fontSize: 13, color: 'var(--accent2)', fontWeight: 600 }}>{fmt(r.precio)}</td>
                      <td style={{ fontFamily: 'DM Mono', fontSize: 13, fontWeight: 600 }}>{fmt(p.precio_establecido)}</td>
                      <td><button onClick={() => deleteProduct(p.id)} className="btn-danger" style={{ padding: '4px 10px', fontSize: 12 }}>Eliminar</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
