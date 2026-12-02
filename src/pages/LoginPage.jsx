import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import GoogleLoginButton from '../components/auth/GoogleLoginButton'
import PasswordInput from '../components/auth/PasswordInput'
import { useAuth } from '../context/AuthContext'
import { isValidEmail } from '../helpers/auth'

const LoginPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { authBackground, from } = location.state ?? {}
  const { login, googleLogin } = useAuth()
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [errors, setErrors] = useState(() => location.state?.message ? { form: location.state.message } : {})
  const [submitting, setSubmitting] = useState(false)
  const updateField = (event) => {
    const { name, value, checked, type } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  const finishLogin = (user) => {
    if (user.role !== 'admin' && authBackground && !from) {
      navigate(-1)
      return
    }
    const requested = from?.pathname === '/orders' ? '/orders' + (from.search || '') : from?.pathname
    const destination = user.role === 'admin' ? requested || '/admin' : requested?.startsWith('/admin') ? '/' : requested || '/'
    navigate(destination, { replace: true })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    const nextErrors = {}

    if (!form.email.trim()) {
      nextErrors.email = 'Vui lòng nhập email.'
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = 'Email chưa đúng định dạng.'
    }

    if (!form.password) {
      nextErrors.password = 'Vui lòng nhập mật khẩu.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const loginPayload = {
      email: form.email.trim(),
      password: form.password,
    }
    setSubmitting(true)
    const result = await login(loginPayload, form.remember)
    setSubmitting(false)
    if (!result.success) {
      setErrors({ form: result.message })
      return
    }

    finishLogin(result.user)
  }

  const handleGoogleCredential = async credential => {
    if (submitting) return
    setSubmitting(true)
    setErrors({})
    const result = await googleLogin(credential, form.remember)
    setSubmitting(false)
    if (!result.success) { setErrors({ form: result.message }); return }
    finishLogin(result.user)
  }

  return (
    <AuthLayout title="Đăng nhập">
      <form id="login-form" autoComplete="on" onSubmit={handleSubmit} noValidate className="space-y-3">
        {location.state?.registered && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">Đăng ký thành công. Vui lòng đăng nhập bằng email của bạn.</p>}
        {location.state?.successMessage && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{location.state.successMessage}</p>}
        {errors.form && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{errors.form}</p>}
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={form.email}
            onChange={updateField}
            placeholder="Nhập địa chỉ email"
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-primary/15 ${
              errors.email ? 'border-red-400 focus:border-red-500' : 'border-slate-300 focus:border-primary'
            }`}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>

        <PasswordInput
          id="login-password"
          name="password"
          label="Mật khẩu"
          value={form.password}
          onChange={updateField}
          autoComplete="current-password"
          placeholder="Nhập mật khẩu"
          error={errors.password}
        />

        <div className="flex items-center flex-wrap justify-between gap-x-4 gap-y-2 text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-slate-600">
            <input
              name="remember"
              type="checkbox"
              checked={form.remember}
              onChange={updateField}
              className="h-4 w-4 rounded border-slate-300 accent-primary"
            />
            Ghi nhớ đăng nhập
          </label>
          <Link to="/forgot-password" replace state={{ authBackground, from }} className="font-medium text-primary hover:underline">
            Quên mật khẩu?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-2"
        >
          {submitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>
      </form>

      <div className="my-3 flex items-center gap-3 text-sm text-slate-600">
        <span className="h-px flex-1 bg-slate-200" />
        <span>Hoặc</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <GoogleLoginButton onCredential={handleGoogleCredential} disabled={submitting} onError={message => setErrors({ form: message })} />

      <p className="mt-4 text-center text-sm text-slate-600">
        Chưa có tài khoản?{' '}
        <Link to="/register" replace state={{ authBackground, from }} className="font-semibold text-primary hover:underline">
          Đăng ký
        </Link>
      </p>
    </AuthLayout>
  )
}

export default LoginPage
