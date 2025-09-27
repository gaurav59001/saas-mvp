import { useEffect, useState } from "react"
import { supabase } from "../supabaseClient"

export default function Admin() {
  const [users, setUsers] = useState([])

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    const { data } = await supabase.from('profiles').select('*')
    setUsers(data)
  }

  const adjustCredits = async (id, delta) => {
    await supabase.from('profiles').update({ credits: supabase.raw('credits + ?', [delta]) }).eq('id', id)
    fetchUsers()
  }

  return (
    <div className="min-h-screen p-8 bg-gray-100">
      <h1 className="text-3xl font-bold mb-4">Admin Panel</h1>
      <table className="min-w-full bg-white">
        <thead>
          <tr>
            <th className="border px-4 py-2">Email</th>
            <th className="border px-4 py-2">Credits</th>
            <th className="border px-4 py-2">Signup Date</th>
            <th className="border px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td className="border px-4 py-2">{u.email}</td>
              <td className="border px-4 py-2">{u.credits}</td>
              <td className="border px-4 py-2">{new Date(u.created_at).toLocaleString()}</td>
              <td className="border px-4 py-2 space-x-2">
                <button className="bg-green-500 text-white px-2 py-1 rounded" onClick={() => adjustCredits(u.id, +10)}>+10</button>
                <button className="bg-red-500 text-white px-2 py-1 rounded" onClick={() => adjustCredits(u.id, -10)}>-10</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
