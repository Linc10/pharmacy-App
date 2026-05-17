import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../App'
import {
  HomeIcon,
  CubeIcon,
  TagIcon,
  UsersIcon,
  TruckIcon,
  ClipboardDocumentListIcon,
  CurrencyDollarIcon,
  ArrowRightOnRectangleIcon,
  ChevronDownIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline'
import { useState } from 'react'
import logo from '../assets/logo.png'   // ✅ your logo

function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigation = [
    { name: 'Dashboard', href: '/', icon: HomeIcon },
    { name: 'Products', href: '/products', icon: CubeIcon },
    { name: 'Categories', href: '/categories', icon: TagIcon },
    { name: 'Customers', href: '/customers', icon: UsersIcon },
    { name: 'Suppliers', href: '/suppliers', icon: TruckIcon },
    { name: 'Orders', href: '/orders', icon: ClipboardDocumentListIcon },
  ]

  // ✅ Add Users menu for ADMIN ONLY
if (user?.role === 'admin') {
  navigation.push({
    name: 'Users',
    href: '/users',
    icon: UsersIcon
  })
}

  // ✅ Role-based menu
  if (user?.role === 'pharmacist') {
    navigation.push({
      name: 'Payments',
      href: '/payments',
      icon: CurrencyDollarIcon
    })
  }

  const isActive = (href) => location.pathname === href

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="bg-white border-b shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex h-16 items-center justify-between">

          {/* ✅ Logo */}
          <div className="flex items-center space-x-2">
            <img
              src={logo}
              alt="Pharmacy Logo"
              className="h-8 w-auto"
            />
            <span className="text-xl font-bold text-blue-600">
              Pharmacy MS
            </span>
          </div>

          {/* ✅ Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            {navigation.map(item => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center text-sm font-medium border-b-2 pb-1 transition ${
                    isActive(item.href)
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-blue-600 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {item.name}
                </Link>
              )
            })}

            {/* ✅ User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center space-x-2 text-gray-700 hover:text-blue-600"
              >
                <span className="text-sm font-medium">{user?.name}</span>
                <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full">
                  {user?.role}
                </span>
                <ChevronDownIcon className="w-4 h-4" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white border rounded-md shadow-lg z-50">
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center"
                  >
                    <ArrowRightOnRectangleIcon className="w-4 h-4 mr-2" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ✅ Mobile Hamburger */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="text-gray-700 hover:text-blue-600"
            >
              <Bars3Icon className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* ✅ MOBILE SLIDE-IN MENU */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          mobileMenuOpen
            ? 'opacity-100 bg-black bg-opacity-40'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className={`bg-white w-64 h-full shadow-lg p-4 transform transition-transform duration-300 ease-in-out
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          {/* Mobile Header */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-2">
              <img src={logo} alt="Logo" className="h-7 w-auto" />
              <span className="font-bold text-blue-600">Pharmacy MS</span>
            </div>
            <button onClick={() => setMobileMenuOpen(false)}>
              <XMarkIcon className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {/* Mobile Links */}
          <div className="space-y-2">
            {navigation.map(item => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center px-3 py-2 rounded text-sm font-medium transition ${
                    isActive(item.href)
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-3" />
                  {item.name}
                </Link>
              )
            })}
          </div>

          {/* Mobile User + Logout */}
          <div className="absolute bottom-6 left-4 right-4">
            <div className="border-t pt-4">
              <div className="text-sm font-medium text-gray-700">
                {user?.name}
              </div>
              <div className="text-xs text-gray-500 mb-3">
                {user?.role}
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center px-4 py-2 text-sm text-white bg-red-600 rounded hover:bg-red-700 transition"
              >
                <ArrowRightOnRectangleIcon className="w-4 h-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar