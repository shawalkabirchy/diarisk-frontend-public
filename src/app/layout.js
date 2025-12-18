import './globals.css'
import Navbar from '../components/Navbar';

export const metadata = {
  title: 'DiaRisk',
  description: 'Diabetes risk indication app'
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  )
}
