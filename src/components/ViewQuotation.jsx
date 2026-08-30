import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import Navbar from './Navbar'

const ViewQuotation = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [quotation, setQuotation] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchQuotation = async () => {
      const { data: q, error: qErr } = await supabase
        .from('quotations')
        .select('*')
        .eq('id', id)
        .single()

      if (qErr || !q) {
        navigate('/quotations')
        return
      }

      const { data: itemsData } = await supabase
        .from('quotation_items')
        .select('*')
        .eq('quotation_id', id)

      setQuotation(q)
      setItems(itemsData || [])
      setLoading(false)
    }

    fetchQuotation()
  }, [id, navigate])

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  const formatAmount = (amount) => {
    return `₹${parseFloat(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="text-center py-16 text-gray-500">Loading quotation...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">

        <div className="mb-4 flex items-center gap-3">
          <button
            onClick={() => navigate('/quotations')}
            className="text-purple-600 text-sm hover:underline"
          >
            ← Back to Quotations
          </button>
          <button
            onClick={() => navigate(`/quotations/${id}/edit`)}
            className="ml-auto bg-yellow-50 text-yellow-600 border border-yellow-200 px-4 py-1.5 rounded-md text-sm font-medium hover:bg-yellow-100 transition"
          >
            Edit Quotation
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8">

          {/* Header */}
          <div className="flex justify-between items-start border-b pb-6 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-purple-600">QuoteFlow</h1>
              <p className="text-gray-500 text-sm mt-1">Quotation Management System</p>
            </div>
            <div className="text-right">
              <h2 className="text-xl font-bold text-gray-800">QUOTATION</h2>
              <p className="text-gray-600 text-sm mt-1">
                #{quotation.quotation_number || 'N/A'}
              </p>
            </div>
          </div>

          {/* Customer + Quotation Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Bill To
              </h3>
              <p className="font-semibold text-gray-800 text-lg">{quotation.customer_name}</p>
              {quotation.company_name && (
                <p className="text-gray-600">{quotation.company_name}</p>
              )}
              {quotation.email && (
                <p className="text-gray-600 text-sm">{quotation.email}</p>
              )}
              {quotation.phone && (
                <p className="text-gray-600 text-sm">{quotation.phone}</p>
              )}
            </div>
            <div className="md:text-right">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Quotation Details
              </h3>
              <div className="space-y-1 text-sm text-gray-600">
                <div className="flex md:justify-end gap-2">
                  <span className="font-medium text-gray-700">Date:</span>
                  <span>{formatDate(quotation.quotation_date)}</span>
                </div>
                <div className="flex md:justify-end gap-2">
                  <span className="font-medium text-gray-700">Valid Until:</span>
                  <span>{formatDate(quotation.valid_until)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Products Table */}
          <div className="mb-8 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
                  <th className="px-4 py-3 text-left font-semibold">#</th>
                  <th className="px-4 py-3 text-left font-semibold">Product / Service</th>
                  <th className="px-4 py-3 text-center font-semibold">Qty</th>
                  <th className="px-4 py-3 text-right font-semibold">Unit Price</th>
                  <th className="px-4 py-3 text-center font-semibold">Disc %</th>
                  <th className="px-4 py-3 text-right font-semibold">Net Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => {
                  const gross = item.quantity * item.unit_price
                  const discAmt = gross * (item.discount / 100)
                  const net = gross - discAmt
                  return (
                    <tr key={item.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-4 py-3 text-gray-600">{index + 1}</td>
                      <td className="px-4 py-3 text-gray-800 font-medium">{item.product_name}</td>
                      <td className="px-4 py-3 text-center text-gray-700">{item.quantity}</td>
                      <td className="px-4 py-3 text-right text-gray-700">{formatAmount(item.unit_price)}</td>
                      <td className="px-4 py-3 text-center text-gray-700">{item.discount}%</td>
                      <td className="px-4 py-3 text-right font-medium text-gray-800">{formatAmount(net)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-8">
            <div className="w-full max-w-xs space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatAmount(quotation.subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>GST (18%)</span>
                <span>{formatAmount(quotation.gst)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-gray-800 border-t pt-2">
                <span>Grand Total</span>
                <span>{formatAmount(quotation.total)}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t pt-4 text-center text-xs text-gray-400">
            This is a computer-generated quotation. Thank you for your business.
          </div>

        </div>
      </div>
    </div>
  )
}

export default ViewQuotation
