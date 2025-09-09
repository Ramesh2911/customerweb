import mysql from 'mysql2/promise'

let dbconnection

export const createConnection = async () => {
  if (!dbconnection) {
    try {
      dbconnection = mysql.createPool({
        host: process.env.MYSQL_HOST,
        port: process.env.MYSQL_PORT,
        database: process.env.MYSQL_DATABASE,
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        acquireTimeout: 60000,
        timeout: 60000,
        reconnect: true
      })

      console.log('Database connection pool established.')
    } catch (error) {
      console.error('Database connection error:', error)
      throw error
    }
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
