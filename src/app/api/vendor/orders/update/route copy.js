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

    const sqlUpdate = reason
      ? `UPDATE hr_order_item SET status = ?, vendor_notes = ? WHERE oiid = ?`
      : `UPDATE hr_order_item SET status = ? WHERE oiid = ?`

    const valuesUpdate = reason ? [status, reason, oiid] : [status, oiid]

    const [result] = await db.query(sqlUpdate, valuesUpdate)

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
