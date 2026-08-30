import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

const Navbar = () => {
  const navigate = useNavigate()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center shadow">
      <h1 className="text-xl font-bold tracking-wide">QuoteFlow</h1>
      <button
        onClick={handleLogout}
        className="bg-white text-blue-600 px-4 py-1.5 rounded-md text-sm font-medium hover:bg-gray-100 transition"
      >
        Logout
      </button>
    </nav>
  )
}

export default Navbar
