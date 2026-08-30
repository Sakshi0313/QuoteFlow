import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import Navbar from './Navbar'

const QuotationList = () => {
  const navigate = useNavigate()
  const [quotations, setQuotations] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchQuotations = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('quotations')
      .select('id, quotation_number, customer_name, company_name, total, quotation_date')
      .order('created_at', { ascending: false })

    if (!error) setQuotations(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchQuotations()
  }, [])

  const handleDelete = async () => {
    setDeleting(true)
    const { error } = await supabase
      .from('quotations')
      .delete()
      .eq('id', deleteId)

    if (!error) {
      setQuotations(quotations.filter((q) => q.id !== deleteId))
    }
    setDeleteId(null)
    setDeleting(false)
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  const formatAmount = (amount) => {
    return `₹${parseFloat(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Quotations</h2>
          <button
            onClick={() => navigate('/quotations/create')}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-5 py-2 rounded-md font-medium hover:from-purple-700 hover:to-indigo-700 transition shadow-sm"
          >
            + Create New Quotation
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-500">Loading quotations...</div>
        ) : quotations.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-16 text-center">
            <p className="text-gray-500 text-lg">No quotations found.</p>
            <p className="text-gray-400 text-sm mt-1">Click "Create New Quotation" to get started.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-left border-b dark:border-gray-600">
                  <th className="px-4 py-3 font-semibold">Quotation No.</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Company</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold text-right">Amount</th>
                  <th className="px-4 py-3 font-semibold text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {quotations.map((q) => (
                  <tr key={q.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <td className="px-4 py-3 font-medium text-purple-600">
                      {q.quotation_number || '-'}
                    </td>
                    <td className="px-4 py-3 text-gray-800 dark:text-gray-100">{q.customer_name}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{q.company_name || '-'}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(q.quotation_date)}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-800 dark:text-gray-100">
                      {formatAmount(q.total)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => navigate(`/quotations/${q.id}`)}
                          className="bg-purple-50 text-purple-600 px-3 py-1 rounded text-xs font-medium hover:bg-purple-100 transition"
                        >
                          View
                        </button>
                        <button
                          onClick={() => navigate(`/quotations/${q.id}/edit`)}
                          className="bg-yellow-50 text-yellow-600 px-3 py-1 rounded text-xs font-medium hover:bg-yellow-100 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteId(q.id)}
                          className="bg-red-50 text-red-600 px-3 py-1 rounded text-xs font-medium hover:bg-red-100 transition"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm mx-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Delete Quotation</h3>
            <p className="text-gray-600 text-sm mb-6">
              Are you sure you want to delete this quotation? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="px-4 py-2 text-sm rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 text-sm rounded-md bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default QuotationList
