import mysql from 'mysql2/promise'

// Global connection pool
let db = null

// Connection configuration
const config = {
  host: process.env.MYSQL_HOST,
  port: process.env.MYSQL_PORT,
  database: process.env.MYSQL_DATABASE,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  waitForConnections: true,
  connectionLimit: 1, // Recommended for most applications
  queueLimit: 0, // Unlimited queuing
  idleTimeout: 10000, // Close idle connections after 10s
  // enableKeepAlive: true, // Maintain connection health
  keepAliveInitialDelay: 10000 // Start keepalive after 10s
}

// Create and manage connection pool
export const createConnection = async () => {
  if (!db) {
    try {
      db = mysql.createPool(config)

      // Handle db errors
      db.on('connection', connection => {
        //console.log('New connection established')
      })

      db.on('acquire', connection => {
        //console.log('Connection acquired')
      })

      db.on('release', connection => {
        //console.log('Connection released')
      })

      db.on('error', err => {
        console.error('Unexpected database error:', err)

        if (err.code === 'PROTOCOL_CONNECTION_LOST') {
          db = null // Force reconnect on next call
        }
      })

      // In development, handle Next.js hot reloads
      if (process.env.NODE_ENV === 'development') {
        if (!global.dbdb) {
          global.dbdb = db
        } else {
          db = global.dbdb
        }
      }
    } catch (error) {
      console.error('Database connection failed:', error)
      throw error
    }
  }

  return db
}

// Graceful shutdown
export const closeConnection = async () => {
  if (db) {
    await db.end()
    db = null

    //console.log('Database connection pool closed')
  }
}

// Health check
export const checkConnection = async () => {
  if (!db) return false

  try {
    const conn = await db.getConnection()

    await conn.ping()
    conn.release()

    return true
  } catch (err) {
    console.error('Connection health check failed:', err)

    return false
  }
}

// Helper function for executing queries with proper error handling
export const executeQuery = async (query, params = []) => {
  try {
    const pool = await createConnection()
    const [results] = await pool.execute(query, params)

    return results
  } catch (error) {
    console.error('Query execution error:', error)
    throw error
  }

  // Note: Connection pool automatically handles connection release
}

// Helper function for transactions
export const executeTransaction = async queries => {
  let connection

  try {
    const pool = await createConnection()

    connection = await pool.getConnection()
    await connection.beginTransaction()

    const results = []

    for (const { query, params } of queries) {
      const [result] = await connection.execute(query, params)

      results.push(result)
    }

    await connection.commit()

    return results
  } catch (error) {
    if (connection) {
      await connection.rollback()
    }

    console.error('Transaction error:', error)
    throw error
  } finally {
    if (connection) {
      connection.release()
    }
  }
}

// Get connection pool status for monitoring
export const getConnectionPoolStatus = async () => {
  try {
    const pool = await createConnection()

    if (!pool) {
      return {
        status: 'Not connected',
        connectionLimit: 'N/A',
        maxIdle: 'N/A',
        activeConnections: 'N/A',
        idleConnections: 'N/A',
        queuedRequests: 'N/A'
      }
    }

    return {
      status: 'Connected',
      connectionLimit: pool.config?.connectionLimit || config.connectionLimit || 'N/A',
      maxIdle: pool.config?.maxIdle || 'N/A',

      // These properties may not be available in all versions
      activeConnections: pool._allConnections?.length || 'N/A',
      idleConnections: pool._freeConnections?.length || 'N/A',
      queuedRequests: pool._connectionQueue?.length || 'N/A'
    }
  } catch (error) {
    console.error('Error getting pool status:', error)

    return {
      status: 'Error',
      error: error.message,
      connectionLimit: 'N/A',
      maxIdle: 'N/A',
      activeConnections: 'N/A',
      idleConnections: 'N/A',
      queuedRequests: 'N/A'
    }
  }
}

// Helper function to update product statistics
export const updateProductStatistics = async productId => {
  try {
    // Get average rating and rating count
    const ratingStatsQuery = `SELECT AVG(rating) as avg_rating, COUNT(*) as rating_count FROM hr_product_rating WHERE product_id = ?`
    const ratingStats = await executeQuery(ratingStatsQuery, [productId])

    // Get review count
    const reviewStatsQuery = `SELECT COUNT(*) as review_count FROM hr_product_review WHERE product_id = ?`
    const reviewStats = await executeQuery(reviewStatsQuery, [productId])

    const averageRating = parseFloat(ratingStats[0]?.avg_rating || 0)
    const ratingCount = parseInt(ratingStats[0]?.rating_count || 0)
    const reviewCount = parseInt(reviewStats[0]?.review_count || 0)

    // Update product table with aggregated statistics
    const updateProductQuery = `
      UPDATE hr_product 
      SET rating = ?, rating_user = ?, reviews = ? 
      WHERE pid = ?
    `

    await executeQuery(updateProductQuery, [averageRating.toFixed(2), ratingCount, reviewCount, productId])

    return {
      average_rating: averageRating.toFixed(2),
      rating_count: ratingCount,
      review_count: reviewCount
    }
  } catch (error) {
    console.error('Error updating product statistics:', error)
    throw error
  }
}

// Helper function to update vendor statistics
export const updateVendorStatistics = async vendorId => {
  try {
    // Get average rating and rating count
    const ratingStatsQuery = `SELECT AVG(rating) as avg_rating, COUNT(*) as rating_count FROM hr_vendor_rating WHERE vendor_id = ?`
    const ratingStats = await executeQuery(ratingStatsQuery, [vendorId])

    // Get review count
    const reviewStatsQuery = `SELECT COUNT(*) as review_count FROM hr_vendor_review WHERE vendor_id = ?`
    const reviewStats = await executeQuery(reviewStatsQuery, [vendorId])

    const averageRating = parseFloat(ratingStats[0]?.avg_rating || 0)
    const ratingCount = parseInt(ratingStats[0]?.rating_count || 0)
    const reviewCount = parseInt(reviewStats[0]?.review_count || 0)

    // Update vendor table with aggregated statistics (vendors are in hr_users table)
    const updateVendorQuery = `
      UPDATE hr_users 
      SET rating = ?, rating_user = ?, reviews = ? 
      WHERE id = ?
    `

    await executeQuery(updateVendorQuery, [averageRating.toFixed(2), ratingCount, reviewCount, vendorId])

    return {
      average_rating: averageRating.toFixed(2),
      rating_count: ratingCount,
      review_count: reviewCount
    }
  } catch (error) {
    console.error('Error updating vendor statistics:', error)
    throw error
  }
}
