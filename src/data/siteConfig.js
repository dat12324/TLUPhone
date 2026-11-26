const name = 'TLUPhone'
const logo = {
  mark: '/brand/logo-mark.jpg',
  light: '',
  dark: '',
}

const siteConfig = {
  name,
  namePrefix: 'TLU',
  logo,
  favicon: { url: logo.mark, type: 'image/jpeg' },
  title: `${name} - Cửa hàng điện thoại trực tuyến`,
  description: `${name} - Cửa hàng điện thoại trực tuyến uy tín, giá tốt nhất`,
  hotline: '1900 1234',
  email: 'contact@tluphone.vn',
  address: 'Đại học Thăng Long, đường Nguyễn Xiển, Hà Nội',
  social: { facebook: 'https://facebook.com' },
  header: {
    message: 'Miễn phí vận chuyển đơn từ 500K',
  },
  footer: {
    description: 'Cửa hàng điện thoại trực tuyến uy tín, cung cấp các sản phẩm smartphone chính hãng với giá tốt nhất thị trường.',
    copyright: `© 2026 ${name}.`,
    links: [
      { label: 'Trang chủ', path: '/' },
      { label: 'Sản phẩm', path: '/products' },
      { label: 'Giỏ hàng', path: '/cart' },
      { label: 'Đơn hàng của tôi', path: '/orders' },
      { label: 'Tài khoản', path: '/profile' },
    ],
    policies: ['Chính sách bảo hành', 'Chính sách vận chuyển', 'Chính sách bảo mật'],
  },
}

export default siteConfig
