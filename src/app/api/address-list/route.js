import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function GET() {
  let db

  try {
    db = await createConnection()

    // Fetch Address Types
    const [addressTypes] = await db.query(`
      SELECT id, type AS label FROM hr_address_type
    `)

    // Fetch Countries
    const [countries] = await db.query(`
      SELECT id, name AS label, phonecode, shortname FROM hr_countries
    `)

    return Response.json({
      addressTypes,
      countries
    })
  } catch (error) {
    console.error('Lookup API Error:', error)

    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
