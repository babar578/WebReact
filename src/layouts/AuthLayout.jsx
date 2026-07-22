import { Outlet } from 'react-router-dom'

/**
 * Minimal layout for login — centers the form without sidebar/navbar.
 */
export default function AuthLayout() {
  return (
    <div className="auth-layout">
      <div className="auth-layout__card">
        <div className="auth-layout__brand">
          <span className="auth-layout__logo">BXM</span>
          <h1>Admin Portal</h1>
          <p>Sign in to manage your application</p>
        </div>
        <Outlet />
      </div>
    </div>
  )
}
