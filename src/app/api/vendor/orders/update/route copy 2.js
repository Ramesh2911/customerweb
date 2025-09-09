import { NextResponse } from 'next/server'

import { createConnection } from '@configs/dbConnect'

export async function POST(req) {
  try {
    const contentType = req.headers.get('content-type') || ''

    let oiid = null
    let status = null
    let reason = ''

    if (contentType.includes('application/json')) {
      const body = await req.json()

      oiid = body.oiid
      status = body.status
      reason = body.reason || ''
    } else if (contentType.includes('multipart/form-data')) {
      const form = await req.formData()

      oiid = form.get('oiid')
      status = form.get('status')
      reason = form.get('reason') || ''
      const orderid = form.get('orderId') // Assuming orderId is also sent in form data

      if (orderid) {
        // Also update hr_order status for the parent order
        await createConnection().then(async db => {
          // Check if any product (order item) for this order has status=1
          const [items] = await db.query(
            'SELECT COUNT(*) as count FROM hr_order_item WHERE order_id = ? AND status = 1',
            [orderid]
          )

          const newStatus = items[0].count > 0 ? 2 : 6

          await db.query('UPDATE hr_order SET status = ? WHERE oid = ?', [newStatus, orderid])
        })
      }
    } else {
      return NextResponse.json({
        message: 'Unsupported content type',
        success: false,
        status: 400
      })
    }

    // Validate inputs
    if (!oiid || !status) {
      return NextResponse.json({
        message: 'oiid and status are required',
        success: false,
        status: 400
      })
    }

    const db = await createConnection()

    let result

    let orderIdForStatus = null

    if (reason) {
      // Update hr_order_item
      const sqlUpdate = `UPDATE hr_order_item SET status = ?, vendor_notes = ? WHERE oiid = ?`
      const valuesUpdate = [status, reason, oiid]
      const [updateResult] = await db.query(sqlUpdate, valuesUpdate)

      result = updateResult

      // Get order_id for this oiid
      const [[itemRow]] = await db.query('SELECT order_id FROM hr_order_item WHERE oiid = ?', [oiid])

      if (itemRow && itemRow.order_id) {
        orderIdForStatus = itemRow.order_id
      }
    } else {
      const sqlUpdate = `UPDATE hr_order_item SET status = ? WHERE oiid = ?`
      const valuesUpdate = [status, oiid]
      const [updateResult] = await db.query(sqlUpdate, valuesUpdate)

      result = updateResult

      // Get order_id for this oiid
      const [[itemRow]] = await db.query('SELECT order_id FROM hr_order_item WHERE oiid = ?', [oiid])

      if (itemRow && itemRow.order_id) {
        orderIdForStatus = itemRow.order_id
      }
    }

    // Always update hr_order status after updating hr_order_item
    if (orderIdForStatus) {
      // Check if any item for this order has status=1
      const [[itemStatusCount]] = await db.query(
        'SELECT COUNT(*) as count FROM hr_order_item WHERE order_id = ? AND status = 1',
        [orderIdForStatus]
      )

      const newStatus = itemStatusCount.count > 0 ? 2 : 6

      await db.query('UPDATE hr_order SET status = ? WHERE oid = ?', [newStatus, orderIdForStatus])
    }

    if (result.affectedRows > 0) {
      return NextResponse.json({
        message: 'Order item updated successfully',
        success: true,
        status: 200
      })
    } else {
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
