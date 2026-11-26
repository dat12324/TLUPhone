import { Link } from 'react-router-dom'
import { FiCheckCircle, FiClock, FiHelpCircle, FiXCircle } from 'react-icons/fi'
import siteConfig from '../../data/siteConfig'
import { formatVnd } from '../../helpers/checkout'

export default function PaymentResult({ order, error, orderId }) {
  const status = order?.paymentMethod === 'VNPAY' ? order.paymentStatus : null
  const paid = status === 'paid'
  const failed = status === 'failed'
  const refunded = status === 'refunded'
  const Icon = paid ? FiCheckCircle : failed ? FiXCircle : error || refunded ? FiHelpCircle : FiClock
  const tone = paid ? 'bg-emerald-50 text-emerald-700' : failed ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'
  const title = paid ? 'Thanh toán thành công!' : failed ? 'Thanh toán chưa thành công' : refunded ? 'Đã hoàn tiền' : error ? 'Chưa xác minh được thanh toán' : 'Đang xác minh thanh toán'
  const message = error || (paid
    ? `Cảm ơn bạn đã mua hàng tại ${siteConfig.name}. Đơn hàng của bạn đã được ghi nhận.`
    : failed ? 'Bạn có thể xem chi tiết đơn hàng để kiểm tra trạng thái.'
      : refunded ? 'Khoản thanh toán của đơn hàng đã được hoàn lại.'
        : 'Đang kiểm tra với VNPay. Bạn có thể xem lại trạng thái trong chi tiết đơn hàng.')
  const detailsLink = orderId ? `/orders?orderId=${encodeURIComponent(orderId)}` : '/orders'

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:py-10">
      <nav aria-label="Đường dẫn" className="mb-3 flex flex-wrap gap-2 text-sm text-slate-600">
        <Link to="/" className="hover:text-primary">Trang chủ</Link>
        <span aria-hidden="true">/</span>
        <Link to="/checkout" className="hover:text-primary">Thanh toán</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Kết quả thanh toán</span>
      </nav>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div role="status" className="border-b border-slate-200 pb-6 text-center">
          <div className={`mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full ${tone}`}>
            <Icon aria-hidden="true" className="h-7 w-7" />
          </div>
          <h1 className={`text-xl font-bold ${paid ? 'text-emerald-700' : 'text-secondary'}`}>{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{message}</p>
        </div>
        {status && (
          <div className="space-y-3 pt-5 text-sm">
            <h2 className="font-semibold text-secondary">Thông tin đơn hàng</h2>
            <dl className="space-y-3">
              <div className="flex justify-between gap-4"><dt className="text-slate-600">Mã đơn hàng</dt><dd className="break-all text-right font-semibold">#{order.orderCode}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-600">Phương thức thanh toán</dt><dd className="font-semibold text-blue-700">VN<span className="text-primary">PAY</span></dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-600">Trạng thái thanh toán</dt><dd className={paid ? 'font-semibold text-emerald-700' : 'font-semibold text-slate-700'}>{paid ? 'Đã thanh toán' : failed ? 'Thất bại' : refunded ? 'Đã hoàn tiền' : 'Chờ thanh toán'}</dd></div>
              <div className="flex justify-between gap-4 border-t border-slate-200 pt-4 font-semibold"><dt>Tổng thanh toán</dt><dd className="text-base text-primary">{formatVnd(order.totalAmount)}</dd></div>
            </dl>
          </div>
        )}
        <div className="mt-4 grid gap-2 text-center text-sm font-semibold">
          <Link to={detailsLink} className="rounded-lg bg-primary px-4 py-3 text-white hover:opacity-90">Xem đơn hàng</Link>
          <Link to="/products" className="rounded-lg border border-primary px-4 py-3 text-primary hover:bg-rose-50">Tiếp tục mua sắm</Link>
        </div>
      </section>
      <p className="mt-4 text-center text-sm text-slate-600">Cần hỗ trợ? <a href={`tel:${siteConfig.hotline.replace(/\s/g, '')}`} className="font-semibold hover:text-primary">{siteConfig.hotline}</a></p>
    </div>
  )
}
