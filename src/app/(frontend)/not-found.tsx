import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="container page-pad">
      <h1>No encontramos esa página</h1>
      <p>Puede que la nota haya cambiado de dirección o ya no esté disponible.</p>
      <Link className="btn" href="/">
        Volver al inicio
      </Link>
    </div>
  )
}
