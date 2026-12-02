import { useEffect, useId, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { FiX } from 'react-icons/fi'
import BrandLogo from '../common/BrandLogo'

const AuthPhoto = ({ className }) => (
  <div
    aria-hidden="true"
    className={`bg-black bg-[url('/images/auth-phones.jpg')] bg-cover bg-center bg-no-repeat ${className}`}
  />
)

const AuthLayout = ({ title, subtitle, children }) => {
  const element = useRef(null)
  const titleId = useId()
  const { state } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const dialog = element.current
    const overflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
    }
  }, [])

  const dismiss = () => {
    if (state?.authBackground) navigate(-1)
    else navigate('/', { replace: true })
  }

  return (
    <dialog
      ref={element}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        dismiss()
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[25rem] overflow-y-auto rounded-2xl bg-white p-0 text-secondary shadow-xl backdrop:bg-slate-950/55 md:max-w-[52rem]"
    >
      <div className="min-h-[min(32rem,calc(100dvh_-_2rem))] md:grid md:grid-cols-[2fr_3fr]">
        <AuthPhoto className="hidden md:block" />
        <div className="relative min-w-0 p-5 sm:p-7">
          <button
            type="button"
            onClick={dismiss}
            aria-label="Đóng"
            className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <FiX className="text-xl" />
          </button>
          <BrandLogo size="sm" />
          <div className="mb-5 mt-4">
            <h1 id={titleId} className="pr-5 text-xl font-bold sm:text-2xl">{title}</h1>
            {subtitle && <p className="mt-2 text-sm leading-6 text-slate-600">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </dialog>
  )
}

export default AuthLayout
