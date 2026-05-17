import { useEffect, useState } from 'react'
import axios from 'axios'

function Users() {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'pharmacist'
  })
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/users')
      setUsers(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    try {
      await axios.post('/api/users', form)
      setMessage('✅ User created successfully')
      fetchUsers()

      setForm({
        name: '',
        email: '',
        password: '',
        role: 'pharmacist'
      })

    } catch (err) {
      setMessage(
        err.response?.data?.message || '❌ Error creating user'
      )
    }
  }

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return

    try {
      await axios.delete(`/api/users/${id}`)
      fetchUsers()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      <h1 className="text-2xl font-bold">User Management</h1>

      {/* FORM */}
      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-semibold mb-3">Create User</h2>

        {message && (
          <div className="mb-3 text-sm">{message}</div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          
          <input
            className="input-field"
            placeholder="Name"
            value={form.name}
            onChange={e => setForm({...form, name: e.target.value})}
          />

          <input
            className="input-field"
            placeholder="Email"
            value={form.email}
            onChange={e => setForm({...form, email: e.target.value})}
          />

          <input
            type="password"
            className="input-field"
            placeholder="Password"
            value={form.password}
            onChange={e => setForm({...form, password: e.target.value})}
          />

          <select
            className="input-field"
            value={form.role}
            onChange={e => setForm({...form, role: e.target.value})}
          >
            <option value="pharmacist">Pharmacist</option>
            <option value="admin">Admin</option>
          </select>

          <button className="btn-primary col-span-1 md:col-span-2">
            Create User
          </button>
        </form>
      </div>

      {/* USERS TABLE */}
      <div className="bg-white shadow rounded overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-sm">Name</th>
              <th className="px-4 py-2 text-left text-sm">Email</th>
              <th className="px-4 py-2 text-left text-sm">Role</th>
              <th className="px-4 py-2 text-left text-sm">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-t">
                <td className="px-4 py-2">{user.name}</td>
                <td className="px-4 py-2">{user.email}</td>
                <td className="px-4 py-2">{user.role}</td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => deleteUser(user.id)}
                    className="text-red-600 text-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  )
}

export default Users