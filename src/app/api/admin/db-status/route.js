import { NextResponse } from 'next/server'

import { getConnectionPoolStatus } from '@/configs/dbConnect'

export async function GET() {
  try {
    const poolStatus = await getConnectionPoolStatus()

    if (poolStatus.status === 'Error') {
      return NextResponse.json(
        {
          success: false,
          message: 'Unable to retrieve connection pool status',
          error: poolStatus.error
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Connection pool status retrieved successfully',
      data: {
        poolStatus,
        timestamp: new Date().toISOString(),
        serverMemory: {
          used: Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 100) / 100,
          total: Math.round((process.memoryUsage().heapTotal / 1024 / 1024) * 100) / 100,
          external: Math.round((process.memoryUsage().external / 1024 / 1024) * 100) / 100
        }
      }
    })
  } catch (error) {
    console.error('DB Status API Error:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to get database status',
        error: error.message
      },
      { status: 500 }
    )
  }
}
