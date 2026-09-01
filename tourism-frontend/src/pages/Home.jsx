import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user, logout } = useAuth()

  return (
    <div style={{ padding: '3rem', fontFamily: 'var(--font-body)' }}>
      <h1 style={{ fontFamily: 'var(--font-display)' }}>
        {user ? `Welcome, ${user.name || user.email}` : 'Welcome'}
      </h1>
      <p style={{ color: 'var(--color-ink-soft)' }}>
        This is a placeholder landing page. Hotels, vehicles, destinations
        and driver-cars listings plug in here next.
      </p>
      {user && (
        <button className="auth-submit" style={{ width: 'auto', padding: '0.6rem 1.2rem' }} onClick={logout}>
          Log out
        </button>
      )}
    </div>
  )
}
