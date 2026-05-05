# DropiTools 🚀

Plataforma de gestión para dropshippers con Supabase + Next.js.

---

## Configuración paso a paso

### 1. Instalar dependencias

```bash
npm install
```

### 2. Crear archivo de variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
NEXT_PUBLIC_SUPABASE_URL=https://sazjcajmqcumcmxztiom.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=TU_ANON_KEY_AQUI
```

Reemplaza `TU_ANON_KEY_AQUI` con tu anon key de Supabase (la que copiaste de Legacy → anon public).

### 3. Ejecutar SQL de triggers en Supabase

Ve a **SQL Editor** en Supabase y ejecuta el contenido del archivo `supabase-triggers.sql`.

Esto crea:
- Trigger que genera el perfil automáticamente cuando alguien se registra
- Políticas para que el admin vea los datos de todos los clientes

### 4. Crear tu cuenta de administrador

Ve a **Authentication → Users** en Supabase y crea un usuario manualmente:
- Email: tu correo
- Password: tu contraseña segura

Luego ve a **SQL Editor** y ejecuta:

```sql
UPDATE profiles SET role = 'admin' WHERE id = 'ID_DEL_USUARIO_ADMIN';
```

Reemplaza `ID_DEL_USUARIO_ADMIN` con el UUID que aparece en Authentication → Users.

### 5. Correr en desarrollo

```bash
npm run dev
```

Abre http://localhost:3000

---

## Despliegue en Vercel

### Paso 1 — Sube el código a GitHub

1. Ve a github.com → New repository → Nombre: `dropitools`
2. En tu carpeta del proyecto ejecuta:

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/dropitools.git
git push -u origin main
```

### Paso 2 — Conecta con Vercel

1. Ve a vercel.com → New Project
2. Importa tu repositorio de GitHub
3. En **Environment Variables** agrega:
   - `NEXT_PUBLIC_SUPABASE_URL` = tu URL de Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = tu anon key
4. Clic en **Deploy**

¡Listo! Tendrás una URL tipo `dropitools.vercel.app` para compartir con tus clientes.

---

## Agregar clientes

Hay dos formas de agregar clientes:

**Opción A (recomendada):** El cliente se registra directamente en tu app. Su perfil se crea automáticamente con rol `client`.

**Opción B:** Tú los creas desde Supabase → Authentication → Users → Add User. Luego el trigger les crea el perfil automáticamente.

Para desactivar un cliente, ve al panel Admin → Usuarios → Desactivar.

---

## Estructura del proyecto

```
dropitools/
├── app/
│   ├── login/          # Página de login
│   ├── dashboard/      # Panel del cliente
│   │   ├── calculadora/
│   │   ├── publicidad/
│   │   ├── gastos/
│   │   └── proyeccion/
│   └── admin/          # Panel del administrador
│       └── datos/
├── components/
│   └── Sidebar.js
├── lib/
│   └── supabase.js
└── supabase-triggers.sql
```
