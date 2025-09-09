import { NextResponse } from 'next/server'

import { createConnection } from '@configs/dbConnect'

export async function POST(req) {
  try {
    const contentType = req.headers.get('content-type') || ''

    console.log('Request received:', { contentType })

    let oiid = null
    let status = null
    let reason = ''
    let quantity = null
    let productId = null

    if (contentType.includes('application/json')) {
      const body = await req.json()

      console.log('Parsed JSON body:', body)
      oiid = body.oiid
      status = body.status
      reason = body.reason || ''
      quantity = body.quantity
      productId = body.productId
    } else if (contentType.includes('multipart/form-data')) {
      const form = await req.formData()

      console.log('Parsed multipart form:', {
        oiid: form.get('oiid'),
        status: form.get('status'),
        reason: form.get('reason'),
        quantity: form.get('quantity'),
        productId: form.get('productId'),
        orderid: form.get('orderId')
      })
      oiid = form.get('oiid')
      status = form.get('status')
      reason = form.get('reason') || ''
      quantity = form.get('quantity')
      productId = form.get('productId')
      const orderid = form.get('orderId') // Assuming orderId is also sent in form data

      if (orderid) {
        console.log('Updating parent hr_order status for orderid:', orderid)
        await createConnection().then(async db => {
          const [items] = await db.query(
            'SELECT COUNT(*) as count FROM hr_order_item WHERE order_id = ? AND status = 1',
            [orderid]
          )

          console.log('Order items with status=1:', items[0].count)
          const newStatus = items[0].count > 0 ? 2 : 6

          await db.query('UPDATE hr_order SET status = ? WHERE oid = ?', [newStatus, orderid])
          console.log('Parent hr_order status updated:', newStatus)
        })
      }
    } else {
      console.log('Unsupported content type:', contentType)

      return NextResponse.json({
        message: 'Unsupported content type',
        success: false,
        status: 400
      })
    }

    // Validate inputs
    if (!oiid || !status) {
      console.error('Validation error: oiid or status missing', { oiid, status })

      return NextResponse.json({
        message: 'oiid and status are required',
        success: false,
        status: 400
      })
    }

    console.log('Validated inputs:', { oiid, status, reason, quantity, productId })

    const db = await createConnection()

    console.log('Database connection established')

    let result

    let orderIdForStatus = null

    if (reason) {
      console.log('Updating hr_order_item with reason:', { oiid, status, reason })
      const sqlUpdate = `UPDATE hr_order_item SET status = ?, vendor_notes = ? WHERE oiid = ?`
      const valuesUpdate = [status, reason, oiid]
      const [updateResult] = await db.query(sqlUpdate, valuesUpdate)

      result = updateResult
      console.log('hr_order_item update result:', result)
      const [[itemRow]] = await db.query('SELECT order_id FROM hr_order_item WHERE oiid = ?', [oiid])

      console.log('Fetched order_id for oiid:', itemRow?.order_id)

      if (itemRow && itemRow.order_id) {
        orderIdForStatus = itemRow.order_id
      }
    } else {
      console.log('Updating hr_order_item without reason:', { oiid, status })
      const sqlUpdate = `UPDATE hr_order_item SET status = ? WHERE oiid = ?`
      const valuesUpdate = [status, oiid]
      const [updateResult] = await db.query(sqlUpdate, valuesUpdate)

      result = updateResult
      console.log('hr_order_item update result:', result)
      const [[itemRow]] = await db.query('SELECT order_id FROM hr_order_item WHERE oiid = ?', [oiid])

      console.log('Fetched order_id for oiid:', itemRow?.order_id)

      if (itemRow && itemRow.order_id) {
        orderIdForStatus = itemRow.order_id
      }
    }

    // Update hr_product stock_quantity if reason, quantity, and productId are present and valid
    if (
      reason &&
      quantity !== null &&
      productId !== null &&
      !isNaN(Number(quantity)) &&
      Number(quantity) > 0 &&
      !isNaN(Number(productId))
    ) {
      try {
        console.log('Updating hr_product stock_quantity:', { quantity, productId })
        await db.query('UPDATE hr_product SET stock_quantity = stock_quantity + ? WHERE pid = ?', [
          Number(quantity),
          Number(productId)
        ])
        console.log('hr_product stock_quantity updated')
      } catch (err) {
        console.error('Error updating hr_product stock_quantity', { quantity, productId, error: err })
      }
    }

    // Always update hr_order status after updating hr_order_item
    if (orderIdForStatus) {
      console.log('Updating hr_order status for orderIdForStatus:', orderIdForStatus)

      const [[itemStatusCount]] = await db.query(
        'SELECT COUNT(*) as count FROM hr_order_item WHERE order_id = ? AND status = 1',
        [orderIdForStatus]
      )

      console.log('Order items with status=1 for hr_order:', itemStatusCount.count)
      const newStatus = itemStatusCount.count > 0 ? 2 : 6

      await db.query('UPDATE hr_order SET status = ? WHERE oid = ?', [newStatus, orderIdForStatus])
      console.log('hr_order status updated:', newStatus)
    }

    if (result.affectedRows > 0) {
      console.log('Order item updated successfully')

      return NextResponse.json({
        message: 'Order item updated successfully',
        success: true,
        status: 200
      })
    } else {
      console.error('No changes detected or record not found', { oiid, status, reason, quantity, productId })

      return NextResponse.json({
        message: 'No changes detected or record not found',
        success: false,
        status: 400
      })
    }
  } catch (error) {
    console.error('Error while updating order item:', error)

    return NextResponse.json({
      message: error.code || 'Unknown error',
      success: false,
      status: error.errno || 500,
      error: error.message
    })
  }
}
