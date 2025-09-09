
import { NextResponse } from 'next/server';

import { createConnection } from '@/configs/dbConnect';

export async function GET() {
  try {
    const db = await createConnection();
    
    const [rows] = await db.execute(
      'SELECT cid, category_name FROM hr_category WHERE is_active = 1'
    );

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error fetching categories:', error);
    
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
