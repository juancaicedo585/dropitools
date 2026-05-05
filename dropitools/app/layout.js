import './globals.css'

export const metadata = {
  title: 'DropiTools',
  description: 'Plataforma de gestión para dropshippers',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
