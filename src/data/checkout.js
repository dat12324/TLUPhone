export const paymentMethods = [
  {
    id: 'cod',
    label: 'Thanh toán khi nhận hàng (COD)',
    description: 'Thanh toán bằng tiền mặt khi nhận hàng',
    available: true,
  },
  {
    id: 'vnpay',
    label: 'VNPay Sandbox',
    description: 'Thanh toán trực tuyến qua cổng VNPay thử nghiệm',
    available: true,
  },
]

export const shippingConfig = {
  standardFee: 30000,
  freeShippingThreshold: 500000,
}
