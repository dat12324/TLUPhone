import { useEffect, useRef, useState } from 'react'
import { FiChevronLeft, FiChevronRight, FiEye, FiLock, FiRefreshCw, FiSearch, FiUnlock, FiUsers } from 'react-icons/fi'
import api from '../../lib/api.js'
import SideDrawer from '../../components/common/SideDrawer'

const controlClass = 'h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-secondary focus:outline-none focus:ring-2 focus:ring-primary/30'
const buttonClass = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50'
const formatDate = value => value ? new Date(value).toLocaleDateString('vi-VN') : '—'

const CustomerAvatar = ({ customer }) => {
  const [failed, setFailed] = useState(false)
  const url = customer.avatar?.url
  useEffect(() => setFailed(false), [url])
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-rose-50 font-semibold text-primary">
      {url && !failed
        ? <img src={url} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="h-full w-full object-cover" />
        : (customer.fullName || customer.email || '?').trim().charAt(0).toUpperCase()}
    </span>
  )
}

const StatusBadge = ({ active }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
    <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
    {active ? 'Hoạt động' : 'Đã khóa'}
  </span>
)

const CustomerDetail = ({ id, onClose }) => {
  const [customer, setCustomer] = useState(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setError('')
    setCustomer(null)
    api.get(`/users/${id}`, { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setCustomer(data.data) })
      .catch(error => { if (!controller.signal.aborted) setError(error.message) })
    return () => controller.abort()
  }, [id, retry])

  return (
    <SideDrawer title="Thông tin khách hàng" onClose={onClose}>
      <div className="flex-1 overflow-y-auto p-5 sm:p-6">
        {error ? <div role="alert" className="space-y-3 text-sm text-red-600"><p>{error}</p><button type="button" className={buttonClass} onClick={() => setRetry(value => value + 1)}>Thử lại</button></div>
          : !customer ? <p role="status" className="text-sm text-slate-500">Đang tải thông tin khách hàng…</p>
            : <>
              <div className="mb-6 flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                <CustomerAvatar customer={customer} />
                <div className="min-w-0"><h3 className="break-words font-semibold">{customer.fullName || 'Chưa có tên'}</h3><p className="break-all text-sm text-slate-500">{customer.email}</p></div>
              </div>
              <dl className="divide-y divide-slate-100 text-sm">
                {[
                  ['Họ và tên', customer.fullName || '—'],
                  ['Email', customer.email || '—'],
                  ['Số điện thoại', customer.phoneNumber || '—'],
                  ['Loại tài khoản', 'Khách hàng'],
                  ['Trạng thái', <StatusBadge key="status" active={customer.isActive} />],
                  ['Xác thực email', customer.emailVerified ? 'Đã xác thực' : 'Chưa xác thực'],
                  ['Ngày xác thực', formatDate(customer.emailVerifiedAt)],
                  ['Ngày tạo', formatDate(customer.createdAt)],
                  ['Cập nhật gần nhất', formatDate(customer.updatedAt)],
                ].map(([label, value]) => <div key={label} className="grid grid-cols-[140px_minmax(0,1fr)] gap-3 py-4"><dt className="text-slate-500">{label}</dt><dd className="break-words font-medium">{value}</dd></div>)}
              </dl>
            </>}
      </div>
      <footer className="border-t border-slate-100 p-5 text-right"><button type="button" className={buttonClass} onClick={onClose}>Đóng</button></footer>
    </SideDrawer>
  )
}

const CustomerStatusDialog = ({ customer, onClose, onSaved }) => {
  const dialog = useRef(null)
  const submitting = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const locking = customer.isActive
  useEffect(() => {
    const previous = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.current.showModal()
    return () => { document.body.style.overflow = overflow; previous?.focus?.() }
  }, [])

  const save = async () => {
    if (submitting.current) return
    submitting.current = true
    setBusy(true)
    setError('')
    try {
      await api.patch(`/users/${customer.id}/status`, { isActive: !customer.isActive })
      onSaved(locking ? 'Đã khóa tài khoản khách hàng.' : 'Đã mở khóa tài khoản khách hàng.')
    } catch (error) {
      setError(error.message)
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="customer-status-title" onCancel={event => { event.preventDefault(); if (!busy) onClose() }} className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-md rounded-2xl border-0 bg-white p-6 text-secondary shadow-xl backdrop:bg-slate-900/40">
      <h2 id="customer-status-title" className="text-xl font-bold">{locking ? 'Khóa tài khoản?' : 'Mở khóa tài khoản?'}</h2>
      <p className="mt-3 break-words text-sm leading-6 text-slate-600">{locking ? 'Khách hàng' : 'Cho phép khách hàng'} <strong className="text-secondary">{customer.fullName || customer.email}</strong> {locking ? 'sẽ không thể đăng nhập hoặc tiếp tục sử dụng tài khoản cho đến khi được mở khóa.' : 'đăng nhập và sử dụng tài khoản trở lại.'}</p>
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" autoFocus disabled={busy} className={buttonClass} onClick={onClose}>Hủy</button>
        <button type="button" disabled={busy} onClick={save} className="min-h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50">{busy ? 'Đang lưu…' : locking ? 'Khóa tài khoản' : 'Mở khóa'}</button>
      </div>
    </dialog>
  )
}

const CustomersPage = () => {
  const [search, setSearch] = useState('')
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [result, setResult] = useState({ data: [], pagination: { total: 0, totalPages: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [detailId, setDetailId] = useState(null)
  const [statusCustomer, setStatusCustomer] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => { setKeyword(search.trim()); setPage(1) }, 300)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3500)
    return () => clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    api.get('/users', {
      params: { page, limit, search: keyword || undefined, isActive: status === 'all' ? undefined : status === 'active' },
      signal: controller.signal,
    }).then(({ data }) => {
      if (controller.signal.aborted) return
      setResult(data)
      if (page > Math.max(1, data.pagination.totalPages)) setPage(Math.max(1, data.pagination.totalPages))
    }).catch(error => {
      if (!controller.signal.aborted) setError(error.message)
    }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [page, limit, keyword, status, reload])

  const { total, totalPages } = result.pagination
  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <header>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-primary"><FiUsers aria-hidden="true" /> Khách hàng</div>
        <h1 className="text-2xl font-bold text-secondary sm:text-3xl">Quản lý khách hàng</h1>
        <p className="mt-2 text-slate-500">Tra cứu thông tin và quản lý trạng thái tài khoản khách hàng.</p>
      </header>
      {notice && <div role="status" className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}
      <section aria-label="Danh sách khách hàng" className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4 sm:p-5">
          <label className="relative min-w-0 flex-1 basis-64"><span className="sr-only">Tìm khách hàng</span><FiSearch aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 text-slate-400" /><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm tên, email, số điện thoại…" className={`${controlClass} w-full pl-10`} /></label>
          <label><span className="sr-only">Trạng thái tài khoản</span><select value={status} onChange={event => { setStatus(event.target.value); setPage(1) }} className={controlClass}><option value="all">Tất cả trạng thái</option><option value="active">Hoạt động</option><option value="locked">Đã khóa</option></select></label>
          <button type="button" disabled={loading} onClick={() => setReload(value => value + 1)} className={buttonClass} aria-label="Tải lại danh sách"><FiRefreshCw aria-hidden="true" /></button>
        </div>
        {error ? <div role="alert" className="p-8 text-center"><p className="mb-4 text-sm text-red-600">{error}</p><button type="button" className={buttonClass} onClick={() => setReload(value => value + 1)}>Thử lại</button></div>
          : <div className="overflow-x-auto" aria-busy={loading}>
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{['Khách hàng', 'Số điện thoại', 'Email', 'Trạng thái', 'Ngày tạo', 'Thao tác'].map(label => <th key={label} scope="col" className="px-5 py-4 font-semibold">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? <tr><td colSpan={6} className="px-5 py-16 text-center text-slate-500" role="status">Đang tải danh sách khách hàng…</td></tr>
                  : result.data.length === 0 ? <tr><td colSpan={6} className="px-5 py-16 text-center text-slate-500">Không tìm thấy khách hàng phù hợp.</td></tr>
                    : result.data.map(customer => <tr key={customer.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-4"><div className="flex items-center gap-3"><CustomerAvatar customer={customer} /><div className="min-w-0"><p className="max-w-64 break-words font-semibold text-secondary">{customer.fullName || 'Chưa có tên'}</p><p className="mt-1 max-w-64 break-all text-xs text-slate-500">{customer.email}</p></div></div></td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">{customer.phoneNumber || '—'}</td>
                      <td className="px-5 py-4"><span className={`whitespace-nowrap text-xs ${customer.emailVerified ? 'text-emerald-700' : 'text-slate-500'}`}>{customer.emailVerified ? 'Đã xác thực' : 'Chưa xác thực'}</span></td>
                      <td className="px-5 py-4"><StatusBadge active={customer.isActive} /></td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">{formatDate(customer.createdAt)}</td>
                      <td className="px-5 py-4"><div className="flex justify-end gap-2"><button type="button" className={buttonClass} onClick={() => setDetailId(customer.id)} aria-label={`Xem ${customer.fullName || customer.email}`}><FiEye aria-hidden="true" />Chi tiết</button><button type="button" className={buttonClass} onClick={() => setStatusCustomer(customer)} aria-label={`${customer.isActive ? 'Khóa' : 'Mở khóa'} ${customer.fullName || customer.email}`}>{customer.isActive ? <FiLock aria-hidden="true" /> : <FiUnlock aria-hidden="true" />}{customer.isActive ? 'Khóa' : 'Mở khóa'}</button></div></td>
                    </tr>)}
              </tbody>
            </table>
          </div>}
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
          <p>{loading ? 'Đang tải…' : error ? 'Chưa tải được dữ liệu' : `Hiển thị ${total ? (page - 1) * limit + 1 : 0}–${Math.min(page * limit, total)} trong ${total} khách hàng`}</p>
          <div className="flex flex-wrap items-center gap-3"><label className="flex items-center gap-2">Số dòng<select value={limit} onChange={event => { setLimit(Number(event.target.value)); setPage(1) }} className={controlClass}>{[10, 20, 50].map(value => <option key={value} value={value}>{value}</option>)}</select></label><button type="button" className={buttonClass} disabled={loading || !!error || page <= 1} onClick={() => setPage(value => value - 1)} aria-label="Trang trước"><FiChevronLeft /></button><span>Trang {page}/{Math.max(1, totalPages)}</span><button type="button" className={buttonClass} disabled={loading || !!error || page >= totalPages} onClick={() => setPage(value => value + 1)} aria-label="Trang sau"><FiChevronRight /></button></div>
        </footer>
      </section>
      {detailId && <CustomerDetail id={detailId} onClose={() => setDetailId(null)} />}
      {statusCustomer && <CustomerStatusDialog customer={statusCustomer} onClose={() => setStatusCustomer(null)} onSaved={message => { setStatusCustomer(null); setNotice(message); setReload(value => value + 1) }} />}
    </div>
  )
}

export default CustomersPage