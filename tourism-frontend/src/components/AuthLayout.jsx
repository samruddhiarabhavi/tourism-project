import './AuthLayout.css'

const DESTINATIONS = ['Ladakh', 'Goa', 'Kerala Backwaters', 'Hampi', 'Rann of Kutch', 'Meghalaya']

export default function AuthLayout({ eyebrow, title, subtitle, children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-hero">
        <div className="auth-hero__mark">Wander</div>
        <h1 className="auth-hero__headline">
          Plan the trip.
          <br />
          Skip the guesswork.
        </h1>
        <p className="auth-hero__body">
          Hotels, cabs and local guides across India, booked from one place —
          built for travellers who plan two weeks ahead and the ones who
          leave tomorrow.
        </p>
        <ul className="auth-hero__route">
          {DESTINATIONS.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-form-panel__inner">
          {eyebrow && <p className="auth-form-panel__eyebrow">{eyebrow}</p>}
          <h2 className="auth-form-panel__title">{title}</h2>
          {subtitle && <p className="auth-form-panel__subtitle">{subtitle}</p>}
          {children}
        </div>
      </main>
    </div>
  )
}
