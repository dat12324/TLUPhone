import { BrowserRouter as Router, useLocation } from 'react-router-dom'
import ScrollToTop from './components/common/ScrollToTop'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import AppRoutes from './routes/AppRoutes'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import ChatbotWidget from './components/common/ChatbotWidget'

const authPaths = ['/login', '/register', '/forgot-password', '/change-password', '/verify-email']

const AppLayout = () => {
  const location = useLocation()
  const showAuthDialog = authPaths.includes(location.pathname)
  const background = showAuthDialog ? location.state?.authBackground ?? '/' : location
  const pathname = typeof background === 'string' ? background : background.pathname
  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/')

  if (isAdminPage) return <><ScrollToTop pathname={pathname} /><AppRoutes /></>

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop pathname={pathname} />
      <Header />
      <main className="flex-1">
        <AppRoutes location={background} />
        {showAuthDialog && <AppRoutes authDialog />}
      </main>
      <Footer />
      <ChatbotWidget />
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <AppLayout />
        </Router>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
