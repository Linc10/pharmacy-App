import { useState, useEffect } from 'react'

import {
  PlusIcon,
  EyeIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline'


function Orders() {
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [viewingOrder, setViewingOrder] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  /* ✅ Customer handling */
  const [customerSearch, setCustomerSearch] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    address: '',
    phone: ''
  })

  const [formData, setFormData] = useState({
    items: [{ product_id: '', quantity: 1, price: 0 }]
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [ordersRes, customersRes, productsRes] = await Promise.all([
        axios.get('/api/order'),
        axios.get('/api/customer'),
        axios.get('/api/product')
      ])

      setOrders(ordersRes.data)
      setCustomers(customersRes.data)
      setProducts(productsRes.data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      items: [{ product_id: '', quantity: 1, price: 0 }]
    })
    setCustomerSearch('')
    setSelectedCustomer(null)
    setCustomerDetails({ name: '', address: '', phone: '' })
    setErrorMessage('')
  }

  const matchingCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase())
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (!selectedCustomer && !customerDetails.name) {
      setErrorMessage('Please enter customer name')
      return
    }

    try {
      const totalAmount = formData.items.reduce(
        (sum, i) => sum + i.price * i.quantity,
        0
      )

      const orderData = {
        customer_id: selectedCustomer?.id || null,
        customer: selectedCustomer
          ? null
          : {
              name: customerDetails.name,
              address: customerDetails.address,
              phone: customerDetails.phone,
            },
        total_amount: totalAmount,
        items: formData.items.map(item => ({
          product_id: parseInt(item.product_id),
          quantity: parseInt(item.quantity),
          unit_price: parseFloat(item.price)
        }))
      }

      await axios.post('/api/order', orderData)
      fetchData()
      setShowModal(false)
      resetForm()

    } catch (error) {
      setErrorMessage(
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Order failed'
      )
    }
  }

  const addOrderItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { product_id: '', quantity: 1, price: 0 }]
    })
  }

  const updateOrderItem = (index, field, value) => {
    const updated = [...formData.items]
    updated[index][field] = value

    if (field === 'product_id') {
      const product = products.find(p => p.id === parseInt(value))
      if (product) updated[index].price = product.price
    }

    setFormData({ ...formData, items: updated })
  }

  const removeOrderItem = (index) => {
    if (formData.items.length > 1) {
      setFormData({
        ...formData,
        items: formData.items.filter((_, i) => i !== index)
      })
    }
  }

  const filteredOrders = orders.filter(order => {
    const customer = customers.find(c => c.id === order.customer_id)
    return customer?.name.toLowerCase().includes(searchTerm.toLowerCase())
  })

  if (loading) {
    return <div className="text-center py-8">Loading orders...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Orders</h1>
        <button
          onClick={() => { resetForm(); setShowModal(true) }}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="w-4 h-4 mr-2" />
          Create Order
        </button>
      </div>

      {/* Search */}
      <div className="max-w-md">
        <input
          type="text"
          placeholder="Search by customer..."
          className="input-field w-full"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Orders Table */}
      <div className="bg-white shadow rounded">
        <table className="min-w-full divide-y">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm">#</th>
              <th className="px-4 py-3 text-left text-sm">Customer</th>
              <th className="px-4 py-3 text-left text-sm">Total</th>
              <th className="px-4 py-3 text-left text-sm">Status</th>
              <th className="px-4 py-3 text-left text-sm">Date</th>
              <th className="px-4 py-3 text-left text-sm">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => (
              <tr key={order.id} className="border-t">
                <td className="px-4 py-2">#{order.id}</td>
                <td className="px-4 py-2">{order.customer?.name}</td>
                <td className="px-4 py-2">${order.total_amount}</td>
                <td className="px-4 py-2">{order.status}</td>
                <td className="px-4 py-2">
                  {new Date(order.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => setViewingOrder(order)}
                    className="text-blue-600"
                  >
                    <EyeIcon className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* CREATE ORDER MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-50">
          <div className="bg-white w-11/12 md:w-3/4 lg:w-2/3 mx-auto mt-16 p-6 rounded shadow">

            <h2 className="text-lg font-bold mb-4">Create Order</h2>

            {errorMessage && (
              <div className="bg-red-100 text-red-700 p-3 rounded mb-3">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* CUSTOMER */}
              <input
                className="input-field w-full"
                placeholder="Customer name..."
                value={customerSearch}
                onChange={e => {
                  setCustomerSearch(e.target.value)
                  setCustomerDetails({ ...customerDetails, name: e.target.value })
                  setSelectedCustomer(null)
                }}
              />

              {customerSearch && !selectedCustomer && (
                <div className="border rounded max-h-40 overflow-y-auto">
                  {matchingCustomers.map(c => (
                    <div
                      key={c.id}
                      onClick={() => {
                        setSelectedCustomer(c)
                        setCustomerSearch(c.name)
                        setCustomerDetails({
                          name: c.name,
                          address: c.address || '',
                          phone: c.phone || ''
                        })
                      }}
                      className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm"
                    >
                      {c.name} — {c.phone}
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  className="input-field"
                  placeholder="Address"
                  value={customerDetails.address}
                  onChange={e =>
                    setCustomerDetails({ ...customerDetails, address: e.target.value })
                  }
                />
                <input
                  className="input-field"
                  placeholder="Phone"
                  value={customerDetails.phone}
                  onChange={e =>
                    setCustomerDetails({ ...customerDetails, phone: e.target.value })
                  }
                />
              </div>

              {/* ITEMS */}
              {formData.items.map((item, index) => (
                <div key={index} className="flex gap-3">
                  <select
                    className="input-field flex-1"
                    value={item.product_id}
                    onChange={e =>
                      updateOrderItem(index, 'product_id', e.target.value)
                    }
                  >
                    <option value="">Select product</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} - ${p.price}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    className="input-field w-20"
                    value={item.quantity}
                    onChange={e =>
                      updateOrderItem(index, 'quantity', e.target.value)
                    }
                  />

                  <div className="w-24 text-right font-medium">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>

                  {formData.items.length > 1 && (
                    <button type="button" onClick={() => removeOrderItem(index)}>
                      ✕
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                onClick={addOrderItem}
                className="text-blue-600 text-sm"
              >
                + Add item
              </button>

              <div className="text-right font-bold">
                Total: $
                {formData.items
                  .reduce((t, i) => t + i.price * i.quantity, 0)
                  .toFixed(2)}
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Orders
import axios from 'axios'
