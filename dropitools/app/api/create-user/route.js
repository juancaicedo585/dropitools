import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export async function POST(request) {
  try {
    const { name, email, password } = await request.json()
    if (!name || !email || !password || password.length < 6) {
      return Response.json({ error: 'Datos incompletos' }, { status: 400 })
    }
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email, password, email_confirm: true,
      user_metadata: { name, role: 'client' }
    })
    if (error) return Response.json({ error: error.message }, { status: 400 })
    await supabaseAdmin.from('profiles').upsert({
      id: data.user.id, name, role: 'client', active: true
    })
    return Response.json({ success: true })
  } catch (err) {
    return Response.json({ error: 'Error interno' }, { status: 500 })
  }
}
