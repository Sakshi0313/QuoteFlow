import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import Navbar from './Navbar'
import ProductRow from './ProductRow'

const GST_RATE = 18

const emptyProduct = () => ({
  product_name: '',
  quantity: '',
  unit_price: '',
  discount: '',
  gross_amount: '0.00',
  discount_amount: '0.00',
  amount: '0.00',
})

const CreateQuotation = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState(false)

  const [customer, setCustomer] = useState({
    customer_name: '',
    company_name: '',
    email: '',
    phone: '',
  })

  const [quotationInfo, setQuotationInfo] = useState({
    quotation_number: '',
    quotation_date: '',
    valid_until: '',
  })

  // Auto-generate quotation number
  useEffect(() => {
    const generateQuotationNumber = async () => {
      const { count } = await supabase
        .from('quotations')
        .select('*', { count: 'exact', head: true })
      const next = (count || 0) + 1
      const padded = String(next).padStart(3, '0')
      setQuotationInfo((prev) => ({ ...prev, quotation_number: `QT-${padded}` }))
    }
    generateQuotationNumber()
  }, [])

  const [products, setProducts] = useState([emptyProduct()])

  // --- Calculation ---
  const subtotal = products.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0)
  const gstAmount = subtotal * (GST_RATE / 100)
  const grandTotal = subtotal + gstAmount

  // --- Handlers ---
  const handleCustomerChange = (e) => {
    setCustomer({ ...customer, [e.target.name]: e.target.value })
  }

  const handleQuotationInfoChange = (e) => {
    setQuotationInfo({ ...quotationInfo, [e.target.name]: e.target.value })
  }

  const handleProductChange = (index, updated) => {
    const newProducts = [...products]
    newProducts[index] = updated
    setProducts(newProducts)
  }

  const addProduct = () => setProducts([...products, emptyProduct()])

  const removeProduct = (index) => {
    setProducts(products.filter((_, i) => i !== index))
  }

  // --- Validation ---
  const validate = () => {
    const errs = {}
    if (!customer.customer_name.trim()) errs.customer_name = 'Customer name is required'
    if (!customer.email.trim()) {
      errs.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      errs.email = 'Enter a valid email'
    }
    if (!quotationInfo.quotation_date) errs.quotation_date = 'Quotation date is required'
    if (products.length === 0) errs.products = 'At least one product is required'
    products.forEach((p, i) => {
      if (parseFloat(p.quantity) <= 0 || p.quantity === '')
        errs[`qty_${i}`] = 'Quantity must be greater than 0'
      if (parseFloat(p.unit_price) < 0 || p.unit_price === '')
        errs[`price_${i}`] = 'Price cannot be negative'
    })
    return errs
  }

  // --- Save ---
  const handleSave = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setLoading(true)

    const { data: quotation, error: qError } = await supabase
      .from('quotations')
      .insert([{
        quotation_number: quotationInfo.quotation_number,
        customer_name: customer.customer_name,
        company_name: customer.company_name,
        email: customer.email,
        phone: customer.phone,
        quotation_date: quotationInfo.quotation_date,
        valid_until: quotationInfo.valid_until || null,
        subtotal: subtotal.toFixed(2),
        gst: gstAmount.toFixed(2),
        total: grandTotal.toFixed(2),
      }])
      .select()
      .single()

    if (qError) {
      setErrors({ save: qError.message })
      setLoading(false)
      return
    }

    const items = products.map((p) => ({
      quotation_id: quotation.id,
      product_name: p.product_name,
      quantity: parseFloat(p.quantity),
      unit_price: parseFloat(p.unit_price),
      discount: parseFloat(p.discount) || 0,
      amount: parseFloat(p.amount),
    }))

    const { error: iError } = await supabase.from('quotation_items').insert(items)

    if (iError) {
      setErrors({ save: iError.message })
      setLoading(false)
      return
    }

    setSuccess(true)
    setTimeout(() => navigate('/quotations'), 1500)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Create New Quotation</h2>

        <form onSubmit={handleSave} className="space-y-6">

          {/* Customer Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">
              Customer Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="customer_name"
                  value={customer.customer_name}
                  onChange={handleCustomerChange}
                  placeholder="Enter customer name"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.customer_name && <p className="text-red-500 text-xs mt-1">{errors.customer_name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                <input
                  type="text"
                  name="company_name"
                  value={customer.company_name}
                  onChange={handleCustomerChange}
                  placeholder="Enter company name"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={customer.email}
                  onChange={handleCustomerChange}
                  placeholder="Enter email"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={customer.phone}
                  onChange={handleCustomerChange}
                  placeholder="Enter phone number"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Quotation Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">
              Quotation Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quotation Number</label>
                <input
                  type="text"
                  name="quotation_number"
                  value={quotationInfo.quotation_number}
                  onChange={handleQuotationInfoChange}
                  readOnly
                  className="w-full border border-gray-200 bg-gray-50 rounded-md px-3 py-2 text-gray-600 cursor-not-allowed focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quotation Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="quotation_date"
                  value={quotationInfo.quotation_date}
                  onChange={handleQuotationInfoChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.quotation_date && <p className="text-red-500 text-xs mt-1">{errors.quotation_date}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Valid Until</label>
                <input
                  type="date"
                  name="valid_until"
                  value={quotationInfo.valid_until}
                  onChange={handleQuotationInfoChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Products */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4 border-b pb-2">
              Products / Services
            </h3>
            {errors.products && <p className="text-red-500 text-xs mb-2">{errors.products}</p>}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-600 text-left">
                    <th className="px-2 py-2">Product Name</th>
                    <th className="px-2 py-2">Qty</th>
                    <th className="px-2 py-2">Unit Price (₹)</th>
                    <th className="px-2 py-2">Discount (%)</th>
                    <th className="px-2 py-2 text-right">Gross</th>
                    <th className="px-2 py-2 text-right">Disc. Amt</th>
                    <th className="px-2 py-2 text-right">Net</th>
                    <th className="px-2 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product, index) => (
                    <ProductRow
                      key={index}
                      index={index}
                      product={product}
                      onChange={handleProductChange}
                      onRemove={removeProduct}
                      showRemove={products.length > 1}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Row errors */}
            {products.map((_, i) => (
              <div key={i}>
                {errors[`qty_${i}`] && <p className="text-red-500 text-xs mt-1">Row {i + 1}: {errors[`qty_${i}`]}</p>}
                {errors[`price_${i}`] && <p className="text-red-500 text-xs mt-1">Row {i + 1}: {errors[`price_${i}`]}</p>}
              </div>
            ))}

            <button
              type="button"
              onClick={addProduct}
              className="mt-4 text-purple-600 border border-purple-600 px-4 py-1.5 rounded-md text-sm hover:bg-purple-50 transition"
            >
              + Add Product
            </button>
          </div>

          {/* Totals */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-end">
              <div className="w-full max-w-sm space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">GST ({GST_RATE}%)</span>
                  <span className="font-medium">₹{gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-bold text-gray-800">
                  <span>Grand Total</span>
                  <span>₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>
          </div>

          {errors.save && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
              <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.save}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg">
              <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Quotation saved successfully! Redirecting...
            </div>
          )}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-2 rounded-md font-medium hover:from-purple-700 hover:to-indigo-700 transition disabled:opacity-50 shadow-sm"
            >
              {loading ? 'Saving...' : 'Save Quotation'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/quotations')}
              className="bg-gray-100 text-gray-700 px-6 py-2 rounded-md font-medium hover:bg-gray-200 transition"
            >
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default CreateQuotation
