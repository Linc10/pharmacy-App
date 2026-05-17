import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../App'
import { PlusIcon, PrinterIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline'

function Payments() {
  const { user } = useAuth()
  const [paymentItems, setPaymentItems] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)
  const [selectedReceipt, setSelectedReceipt] = useState(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [formData, setFormData] = useState({
    order_id: '',
    amount: '',
    payment_method: 'cash',
    notes: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [paymentsRes, ordersRes] = await Promise.all([
        axios.get('/api/payment'),
        axios.get('/api/order')
      ])

      setPaymentItems(paymentsRes.data)
      setOrders(ordersRes.data.filter(order => order.status !== 'completed'))
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const response = await axios.post('/api/payment', {
        ...formData,
        amount: parseFloat(formData.amount)
      })

      fetchData()
      setShowModal(false)
      resetForm()

      // Show receipt
      if (response.data.receipt) {
        setSelectedReceipt(response.data.receipt)
        setShowReceipt(true)
      }
    } catch (error) {
      console.error('Error processing payment:', error)
      alert(error.response?.data?.message || 'Error processing payment')
    }
  }

  const handleViewReceipt = async (paymentId) => {
    try {
      const response = await axios.get(`/api/payment/${paymentId}/receipt`)
      setSelectedReceipt(response.data)
      setShowReceipt(true)
    } catch (error) {
      console.error('Error fetching receipt:', error)
    }
  }

  const handleRefund = async (paymentId) => {
    if (window.confirm('Are you sure you want to refund this payment?')) {
      try {
        await axios.post(`/api/payment/${paymentId}/refund`)
        fetchData()
      } catch (error) {
        console.error('Error refunding payment:', error)
        alert(error.response?.data?.message || 'Error refunding payment')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      order_id: '',
      amount: '',
      payment_method: 'cash',
      notes: ''
    })
  }

  const filteredPayments = filterStatus === 'all'
    ? paymentItems
    : paymentItems.filter(p => p.status === filterStatus)

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading payments...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Payment Management</h1>
        <button
          onClick={() => {
            resetForm()
            setShowModal(true)
          }}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="w-4 h-4 mr-2" />
          Process Payment
        </button>
      </div>

      {/* Filter Buttons */}
      <div className="flex space-x-2">
        {['all', 'completed', 'pending', 'cancelled'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filterStatus === status
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Payments Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Receipt #
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Order
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Method
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Pharmacist
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredPayments.map((payment) => (
              <tr key={payment.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {payment.receipt_number}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  #{payment.order_id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ${payment.amount}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {payment.payment_method}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {payment.user?.name || 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(payment.status)}`}>
                    {payment.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    onClick={() => handleViewReceipt(payment.id)}
                    className="text-blue-600 hover:text-blue-900"
                    title="View Receipt"
                  >
                    <PrinterIcon className="w-4 h-4" />
                  </button>
                  {payment.status === 'completed' && (
                    <button
                      onClick={() => handleRefund(payment.id)}
                      className="text-red-600 hover:text-red-900 text-xs"
                    >
                      Refund
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Payment Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-2/3 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <CurrencyDollarIcon className="w-6 h-6 mr-2 text-green-600" />
                Process Payment & Issue Receipt
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Select Order</label>
                  <select
                    required
                    className="input-field"
                    value={formData.order_id}
                    onChange={(e) => {
                      const orderId = e.target.value
                      const order = orders.find(o => o.id === parseInt(orderId))
                      setFormData({
                        ...formData,
                        order_id: orderId,
                        amount: order ? order.total_amount : ''
                      })
                    }}
                  >
                    <option value="">Select an unpaid order</option>
                    {orders.map(order => (
                      <option key={order.id} value={order.id}>
                        Order #{order.id} - ${order.total_amount} ({order.customer?.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="input-field bg-gray-50"
                    placeholder="Amount"
                    value={formData.amount}
                    readOnly
                  />
                  <p className="text-xs text-gray-500 mt-1">Amount is automatically set from order total</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                  <select
                    required
                    className="input-field"
                    value={formData.payment_method}
                    onChange={(e) => setFormData({...formData, payment_method: e.target.value})}
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="cheque">Cheque</option>
                    <option value="online">Online Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                  <textarea
                    rows={3}
                    className="input-field"
                    placeholder="Optional notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Process Payment & Issue Receipt
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {showReceipt && selectedReceipt && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-8 border w-11/12 md:w-2/3 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold">RECEIPT</h2>
              <p className="text-gray-600">Receipt #{selectedReceipt.receipt_number}</p>
            </div>

            <div className="border-t pt-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Receipt Date & Time:</strong><br/>
                  {new Date(selectedReceipt.issued_date).toLocaleString()}
                </div>
                <div>
                  <strong>Issued By:</strong><br/>
                  {selectedReceipt.issuedBy?.name || user?.name || 'Unknown'}
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center text-sm font-medium pb-2">
                  <span>Amount Paid:</span>
                  <span>${selectedReceipt.total_amount}</span>
                </div>
                <div className="flex justify-between items-center text-sm pb-2">
                  <span>Payment Method:</span>
                  <span>{selectedReceipt.payment_method}</span>
                </div>
              </div>

              {selectedReceipt.notes && (
                <div className="border-t pt-4 text-sm">
                  <strong>Notes:</strong><br/>
                  {selectedReceipt.notes}
                </div>
              )}

              <div className="border-t pt-4 text-center text-xs text-gray-600 space-y-2">
                <p>Thank you for your business!</p>
                <p className="text-gray-400">© 2026 Abtech Solutions | abrahamaniabo@gmail.com</p>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6 mt-6 border-t">
              <button
                onClick={() => window.print()}
                className="btn-primary flex items-center"
              >
                <PrinterIcon className="w-4 h-4 mr-2" />
                Print Receipt
              </button>
              <button
                onClick={() => setShowReceipt(false)}
                className="btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Payments