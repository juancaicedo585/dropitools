'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function AdminPage() {
  const [users, setUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadUsers() }, [])

  const loadUsers = async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
    setUsers(data || [])
    setLoading(false)
  }

  const toggleUser = async (id, active) => {
    await supabase.from('profiles').update({ active: !active }).eq('id', id)
    setUsers(users.map(u => u.id === id ? { ...u, active: !active } : u))
  }

  const createUser = async () => {
    if (!form.name || !form.email || form.password.length < 6) { setError('Completa todos los campos (mínimo 6 caracteres en contraseña)'); return }
    setSaving(true); setError('')
    const { data, error: authErr } = await supabase.auth.admin ? 
      { data: null, error: { message: 'use service role' } } : 
      await supabase.auth.signUp({ email: form.email, password: form.password })
    
    if (authErr) {
      const res = await fetch('/api/create-user', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const json = await res.json()
      if (!res.ok) { setError(json.error || 'Error al crear usuario'); setSaving(false); return }
    } else if (data?.user) {
      await supabase.from('profiles').upsert([{ id: data.user.id, name: form.name, role: 'client', active: true }])
    }
    setForm({ name: '', email: '', password: '' }); setShowForm(false); loadUsers(); setSaving(false)
  }

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>Gestión de usuarios</h1>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>Controla quién tiene acceso a la plataforma</p>
        </div>
        <button className="btn-primary" onClick={() => { setShowForm(!showForm); setError('') }}>+ Nuevo usuario</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: '1rem' }}>Crear nuevo cliente</div>
          <div className="grid2" style={{ gap: 12, marginBottom: 12 }}>
            <div className="form-row" style={{ marginBottom: 0 }}><label>Nombre completo</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Carlos Mendez" /></div>
            <div className="form-row" style={{ marginBottom: 0 }}><label>Correo electrónico</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="cliente@gmail.com" /></div>
          </div>
          <div className="form-row"><label>Contraseña temporal</label><input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="mínimo 6 caracteres" /></div>
          {error && <div style={{ color: 'var(--red)', fontSize: 13, padding: '8px 12px', background: 'var(--red-bg)', borderRadius: 8, marginBottom: 12 }}>{error}</div>}
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-primary" onClick={createUser} disabled={saving}>{saving ? 'Creando...' : 'Crear usuario'}</button>
            <button onClick={() => { setShowForm(false); setError('') }}>Cancelar</button>
          </div>
          <div style={{ marginTop: 12, padding: 12, background: 'var(--amber-bg)', borderRadius: 8, border: '0.5px solid rgba(245,158,11,0.3)' }}>
            <div style={{ fontSize: 12, color: 'var(--amber)', fontWeight: 500 }}>Nota importante</div>
            <div style={{ fontSize: 12, color: 'var(--amber)', marginTop: 4, opacity: 0.9 }}>Para crear usuarios desde el panel admin necesitas configurar la API de administración en Supabase. Ver instrucciones en el README.</div>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text3)' }}>Cargando usuarios...</div>
        ) : users.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text3)', fontSize: 14 }}>No hay usuarios registrados</div>
        ) : (
          <table>
            <thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Registro</th><th>Acciones</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--bg3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, color: 'var(--accent2)', flexShrink: 0 }}>
                        {u.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 14 }}>{u.name}</div>
                      </div>
                    </div>
                  </td>
                  <td>{u.role === 'admin' ? <span className="badge badge-accent">Admin</span> : <span className="badge badge-green">Cliente</span>}</td>
                  <td>{u.active ? <span className="badge badge-green">Activo</span> : <span className="badge badge-red">Inactivo</span>}</td>
                  <td style={{ fontSize: 12, color: 'var(--text3)' }}>{new Date(u.created_at).toLocaleDateString('es-CO')}</td>
                  <td>
                    {u.role !== 'admin' && (
                      <button onClick={() => toggleUser(u.id, u.active)} className={u.active ? 'btn-danger' : ''} style={{ fontSize: 12, padding: '5px 12px' }}>
                        {u.active ? 'Desactivar' : 'Activar'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
