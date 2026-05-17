import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  CubeIcon,
  TagIcon,
  UsersIcon,
  TruckIcon,
  ClipboardDocumentListIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

function Dashboard() {
  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    customers: 0,
    suppliers: 0,
    orders: 0,
    lowStockProducts: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [productsRes, categoriesRes, customersRes, suppliersRes, ordersRes] = await Promise.all([
        axios.get('/api/product'),
        axios.get('/api/category'),
        axios.get('/api/customer'),
        axios.get('/api/supplier'),
        axios.get('/api/order')
      ])

      // Check for low stock products
      const lowStockProducts = productsRes.data.filter(product =>
        product.quantity <= product.reorder_level
      )

      setStats({
        products: productsRes.data.length,
        categories: categoriesRes.data.length,
        customers: customersRes.data.length,
        suppliers: suppliersRes.data.length,
        orders: ordersRes.data.length,
        lowStockProducts
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      name: 'Total Products',
      value: stats.products,
      icon: CubeIcon,
      color: 'bg-blue-500'
    },
    {
      name: 'Categories',
      value: stats.categories,
      icon: TagIcon,
      color: 'bg-green-500'
    },
    {
      name: 'Customers',
      value: stats.customers,
      icon: UsersIcon,
      color: 'bg-purple-500'
    },
    {
      name: 'Suppliers',
      value: stats.suppliers,
      icon: TruckIcon,
      color: 'bg-orange-500'
    },
    {
      name: 'Orders',
      value: stats.orders,
      icon: ClipboardDocumentListIcon,
      color: 'bg-indigo-500'
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className={`p-3 rounded-md ${stat.color}`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {stat.name}
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stat.value}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Low Stock Alert */}
      {stats.lowStockProducts.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                <strong>Low Stock Alert:</strong> {stats.lowStockProducts.length} product(s) are below reorder level
              </p>
              <div className="mt-2">
                <ul className="text-sm text-yellow-700">
                  {stats.lowStockProducts.slice(0, 3).map((product) => (
                    <li key={product.id}>
                      • {product.name} (Stock: {product.quantity}, Reorder: {product.reorder_level})
                    </li>
                  ))}
                  {stats.lowStockProducts.length > 3 && (
                    <li>• ...and {stats.lowStockProducts.length - 3} more</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity Placeholder */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Recent Activity
          </h3>
          <div className="text-sm text-gray-500">
            Recent orders, product updates, and system activities will appear here.
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard