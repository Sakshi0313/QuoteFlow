const ProductRow = ({ index, product, onChange, onRemove, showRemove }) => {
  const handleChange = (field, value) => {
    const updated = { ...product, [field]: value }

    const qty = parseFloat(updated.quantity) || 0
    const price = parseFloat(updated.unit_price) || 0
    const disc = parseFloat(updated.discount) || 0

    const gross = qty * price
    const discountAmt = gross * (disc / 100)
    const net = gross - discountAmt

    updated.gross_amount = gross.toFixed(2)
    updated.discount_amount = discountAmt.toFixed(2)
    updated.amount = net.toFixed(2)

    onChange(index, updated)
  }

  return (
    <tr className="border-b">
      <td className="px-2 py-2">
        <input
          type="text"
          value={product.product_name}
          onChange={(e) => handleChange('product_name', e.target.value)}
          placeholder="Product name"
          className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </td>
      <td className="px-2 py-2">
        <input
          type="number"
          value={product.quantity}
          onChange={(e) => handleChange('quantity', e.target.value)}
          placeholder="0"
          min="0"
          className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </td>
      <td className="px-2 py-2">
        <input
          type="number"
          value={product.unit_price}
          onChange={(e) => handleChange('unit_price', e.target.value)}
          placeholder="0.00"
          min="0"
          className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </td>
      <td className="px-2 py-2">
        <input
          type="number"
          value={product.discount}
          onChange={(e) => handleChange('discount', e.target.value)}
          placeholder="0"
          min="0"
          max="100"
          className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </td>
      <td className="px-2 py-2 text-sm text-gray-700 text-right">
        ₹{parseFloat(product.gross_amount || 0).toLocaleString('en-IN')}
      </td>
      <td className="px-2 py-2 text-sm text-gray-700 text-right">
        ₹{parseFloat(product.discount_amount || 0).toLocaleString('en-IN')}
      </td>
      <td className="px-2 py-2 text-sm font-medium text-gray-800 text-right">
        ₹{parseFloat(product.amount || 0).toLocaleString('en-IN')}
      </td>
      <td className="px-2 py-2 text-center">
        {showRemove && (
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="text-red-500 hover:text-red-700 text-lg font-bold"
          >
            ×
          </button>
        )}
      </td>
    </tr>
  )
}

export default ProductRow
