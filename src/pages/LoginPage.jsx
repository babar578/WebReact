import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useFinancialYears } from '../hooks/useFinancialYears'
import { findFinancialYearByCode } from '../models/FinancialYear'
import { ROUTES } from '../constants/routes'
import FormField from '../components/common/FormField'
import Button from '../components/common/Button'

export default function LoginPage() {
  const { login, loading: loginLoading, error } = useAuth()
  const {
    financialYears,
    loading: fyLoading,
    error: fyError,
    retry: retryFyLoad,
  } = useFinancialYears()

  const navigate = useNavigate()
  const usernameRef = useRef(null)

  const [credentials, setCredentials] = useState({
    UName: '',
    UPwd: '',
    fyCode: '',
  })

  const [localError, setLocalError] = useState(null)

  // Auto-select first FY (latest because service returns FYCode DESC)
  useEffect(() => {
    if (financialYears.length > 0 && !credentials.fyCode) {
      setCredentials((prev) => ({
        ...prev,
        fyCode: String(financialYears[0].fyCode),
      }))
    }
  }, [financialYears, credentials.fyCode])

  // Focus Username after FY list is loaded
  useEffect(() => {
    if (!fyLoading && financialYears.length > 0) {
      setTimeout(() => {
        usernameRef.current?.focus()
      }, 0)
    }
  }, [fyLoading, financialYears])

  const handleChange = (e) => {
    const { name, value } = e.target
    setCredentials((prev) => ({ ...prev, [name]: value }))
    setLocalError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!credentials.fyCode) {
      setLocalError('Financial Year is required')
      return
    }

    if (!credentials.UName || !credentials.UPwd) {
      setLocalError('Username and password are required')
      return
    }

    const financialYear = findFinancialYearByCode(
      financialYears,
      credentials.fyCode
    )

    if (!financialYear) {
      setLocalError('Please select a valid Financial Year')
      return
    }

    try {
      await login({
        UName: credentials.UName,
        UPwd: credentials.UPwd,
        financialYear,
      })

      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch (err) {
      setLocalError(err.message)
    }
  }

  const displayError = localError || error
  const isFormDisabled =
    fyLoading || !!fyError || financialYears.length === 0

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <h2>Sign In</h2>

      <p className="login-form__hint">
        Select a financial year, then sign in with your credentials.
      </p>

      {displayError && (
        <div className="alert alert--error">{displayError}</div>
      )}

      {fyError && (
        <div className="alert alert--error">
          {fyError}
          <button
            type="button"
            className="btn btn--ghost btn--sm login-form__retry"
            onClick={retryFyLoad}
          >
            Retry
          </button>
        </div>
      )}

      <FormField
        ref={usernameRef}
        label="Username"
        name="UName"
        value={credentials.UName}
        onChange={handleChange}
        required
        disabled={isFormDisabled}
        placeholder="Enter username"
      />

      <FormField
        label="Password"
        name="UPwd"
        type="password"
        value={credentials.UPwd}
        onChange={handleChange}
        required
        disabled={isFormDisabled}
        placeholder="Enter password"
      />

      <FormField
        label="Financial Year"
        name="fyCode"
        as="select"
        value={credentials.fyCode}
        onChange={handleChange}
        required
        disabled={fyLoading || !!fyError}
        error={
          !credentials.fyCode &&
          localError?.includes('Financial Year')
            ? localError
            : undefined
        }
      >
        {financialYears.map((fy) => (
          <option key={fy.fyCode} value={fy.fyCode}>
            {fy.fyName}
          </option>
        ))}
      </FormField>

      <Button
        type="submit"
        loading={loginLoading}
        disabled={isFormDisabled}
        className="login-form__submit"
      >
        Sign In
      </Button>
    </form>
  )
}