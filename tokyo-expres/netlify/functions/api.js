const { Pool } = require('pg');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

exports.handler = async (event, context) => {
  const path = event.path.replace('/.netlify/functions/api', '');
  const method = event.httpMethod;
  
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
  };

  if (method === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    // Auth middleware
    const verifyToken = (token) => {
      return jwt.verify(token, process.env.JWT_SECRET);
    };

    // Routes
    switch(true) {
      case path === '/auth/login' && method === 'POST':
        const { email, password } = JSON.parse(event.body);
        const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (user.rows.length === 0) throw new Error('User not found');
        
        const valid = await bcrypt.compare(password, user.rows[0].password_hash);
        if (!valid) throw new Error('Invalid password');
        
        const token = jwt.sign(
          { userId: user.rows[0].id, role: user.rows[0].role }, 
          process.env.JWT_SECRET, 
          { expiresIn: '24h' }
        );
        
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ token, user: user.rows[0] })
        };

      case path === '/packages' && method === 'GET':
        const packages = await pool.query('SELECT * FROM packages ORDER BY created_at DESC');
        return { statusCode: 200, headers, body: JSON.stringify(packages.rows) };

      case path === '/packages' && method === 'POST':
        const auth = event.headers.authorization;
        const decoded = verifyToken(auth.replace('Bearer ', ''));
        if (decoded.role !== 'admin') throw new Error('Unauthorized');
        
        const pkg = JSON.parse(event.body);
        const newPkg = await pool.query(
          `INSERT INTO packages (tracking_number, sender_name, receiver_name, origin, destination) 
           VALUES ($1, $2, $3, $4, $5) RETURNING *`,
          [pkg.tracking_number, pkg.sender_name, pkg.receiver_name, pkg.origin, pkg.destination]
        );
        return { statusCode: 201, headers, body: JSON.stringify(newPkg.rows[0]) };

      default:
        return { statusCode: 404, headers, body: JSON.stringify({ error: 'Not found' }) };
    }
  } catch (error) {
    return { 
      statusCode: 500, 
      headers, 
      body: JSON.stringify({ error: error.message }) 
    };
  }
};