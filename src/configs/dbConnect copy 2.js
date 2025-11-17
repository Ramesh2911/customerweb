import mysql from 'mysql2/promise'

// Global singleton instance
let dbconnection
let isConnecting = false

export const createConnection = async () => {
  // If already connecting, wait for it to complete
  if (isConnecting) {
    while (isConnecting) {
      await new Promise(resolve => setTimeout(resolve, 50))
    }

    return dbconnection
  }

  if (!dbconnection) {
    try {
      isConnecting = true
      console.log('🔄 Creating new database connection pool...')

      dbconnection = mysql.createPool({
        host: process.env.MYSQL_HOST,
        port: process.env.MYSQL_PORT,
        database: process.env.MYSQL_DATABASE,
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD,
        waitForConnections: true,
        connectionLimit: 10, // Increased back to handle concurrent requests
        queueLimit: 0,
        idleTimeout: 600000, // 10 minutes - keep connections alive longer
        maxIdle: 10, // Keep all connections idle for reuse
        multipleStatements: false // Security best practice
      })

      // Add connection event listeners for monitoring
      dbconnection.on('connection', connection => {
        // Only log in development mode to reduce noise
        if (process.env.NODE_ENV === 'development') {
          console.log('🔗 DB connection opened:', connection.threadId)
        }
      })

      dbconnection.on('release', connection => {
        // Only log in development mode to reduce noise
        if (process.env.NODE_ENV === 'development') {
          console.log('🔓 DB connection released:', connection.threadId)
        }
      })

      dbconnection.on('error', err => {
        console.error('🚨 Database connection error:', err)

        if (err.code === 'PROTOCOL_CONNECTION_LOST') {
          console.log('🔄 Connection lost, will reconnect automatically...')

          // Don't reset dbconnection here - let pool handle reconnection
        } else if (err.code === 'ECONNREFUSED') {
          console.error('🚨 Database connection refused')
        }
      })

      console.log('✅ Database connection pool established.')
      isConnecting = false
    } catch (error) {
      console.error('🚨 Database connection error:', error)
      dbconnection = null // Reset on error
      isConnecting = false
      throw error
    }
  } else {
    console.log('♻️ Reusing existing database connection pool')
  }

  return dbconnection
}

export const closeConnection = async () => {
  if (dbconnection) {
    try {
      await dbconnection.end()

      dbconnection = null
      console.log('Database connection pool closed.')
    } catch (error) {
      console.error('Error closing database connection:', error)
    }
  }
}

// Get a manual connection from the pool (requires manual release)
export const getConnection = async () => {
  try {
    const pool = await createConnection()
    const connection = await pool.getConnection()

    return connection
  } catch (error) {
    console.error('Error getting connection from pool:', error)
    throw error
  }
}

// Helper function for executing queries with proper error handling
export const executeQuery = async (query, params = []) => {
  let connection

  try {
    connection = await createConnection()
    const [results] = await connection.execute(query, params)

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

    return {
      connectionLimit: pool.config.connectionLimit,
      maxIdle: pool.config.maxIdle,

      // acquireTimeout: pool.config.acquireTimeout, // Deprecated in MySQL2 v3+
      // timeout: pool.config.timeout, // Deprecated in MySQL2 v3+

      // These properties may not be available in all versions
      activeConnections: pool._allConnections?.length || 'N/A',
      idleConnections: pool._freeConnections?.length || 'N/A',
      queuedRequests: pool._connectionQueue?.length || 'N/A'
    }
  } catch (error) {
    console.error('Error getting pool status:', error)

    return null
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

    // Update vendor table with aggregated statistics (assuming similar structure)
    const updateVendorQuery = `
      UPDATE hr_user
      SET rating = ?, rating_user = ?, reviews = ? 
      WHERE vid = ?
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
