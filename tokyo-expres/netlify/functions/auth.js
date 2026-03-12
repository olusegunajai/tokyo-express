/**
 * Authentication endpoints for Tokyo Express CMS
 * Login, logout, token refresh, password reset
 */

import { query } from '../../src/db/neon-client.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as cookie from 'cookie';

const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_EXPIRY = '7d';

export default async (request, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }

  const url = new URL(request.url);
  const action = url.pathname.replace('/auth/', '');

  try {
    switch (action) {
      case 'login':
        return handleLogin(request, headers);
      case 'logout':
        return handleLogout(request, headers);
      case 'refresh':
        return handleRefresh(request, headers);
      case 'me':
        return handleMe(request, headers);
      default:
        return jsonResponse({ error: 'Not found' }, headers, 404);
    }
  } catch (error) {
    console.error('Auth Error:', error);
    return jsonResponse({ error: 'Internal server error' }, headers, 500);
  }
};

async function handleLogin(request, headers) {
  const body = await request.json();
  const { email, password, remember } = body;

  if (!email || !password) {
    return jsonResponse({ error: 'Email and password required' }, headers, 400);
  }

  // Find user
  const users = await query(
    'SELECT * FROM users WHERE email = $1 AND status = $2',
    [email, 'active']
  );

  if (!users.length) {
    return jsonResponse({ error: 'Invalid credentials' }, headers, 401);
  }

  const user = users[0];

  // Verify password
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return jsonResponse({ error: 'Invalid credentials' }, headers, 401);
  }

  // Update last login
  await query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

  // Generate JWT
  const token = jwt.sign(
    { 
      userId: user.id, 
      email: user.email, 
      role: user.role,
      name: `${user.first_name || ''} ${user.last_name || ''}`.trim()
    },
    JWT_SECRET,
    { expiresIn: remember ? '30d' : TOKEN_EXPIRY }
  );

  // Create session in database
  const sessionId = await query(`
    INSERT INTO sessions (user_id, token, expires_at, ip_address, user_agent)
    VALUES ($1, $2, NOW() + INTERVAL '${remember ? '30 days' : '7 days'}', $3, $4)
    RETURNING id
  `, [user.id, token, request.headers.get('x-forwarded-for'), request.headers.get('user-agent')]);

  // Set cookie
  const cookieHeader = cookie.serialize('auth_token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: remember ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60,
    path: '/'
  });

  return jsonResponse({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
      role: user.role,
      avatar: user.avatar_url
    },
    token
  }, {
    ...headers,
    'Set-Cookie': cookieHeader
  });
}

async function handleLogout(request, headers) {
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '') || 
                cookie.parse(request.headers.get('cookie') || '').auth_token;

  if (token) {
    // Remove session from database
    await query('DELETE FROM sessions WHERE token = $1', [token]);
  }

  // Clear cookie
  const cookieHeader = cookie.serialize('auth_token', '', {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 0,
    path: '/'
  });

  return jsonResponse({ success: true }, {
    ...headers,
    'Set-Cookie': cookieHeader
  });
}

async function handleRefresh(request, headers) {
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    return jsonResponse({ error: 'No token provided' }, headers, 401);
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Check if session exists and is valid
    const sessions = await query(
      'SELECT * FROM sessions WHERE token = $1 AND expires_at > NOW()',
      [token]
    );

    if (!sessions.length) {
      return jsonResponse({ error: 'Session expired' }, headers, 401);
    }

    // Generate new token
    const newToken = jwt.sign(
      { userId: decoded.userId, email: decoded.email, role: decoded.role },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    );

    // Update session
    await query(
      'UPDATE sessions SET token = $1, expires_at = NOW() + INTERVAL \'7 days\' WHERE id = $2',
      [newToken, sessions[0].id]
    );

    return jsonResponse({ success: true, token: newToken }, headers);
  } catch (error) {
    return jsonResponse({ error: 'Invalid token' }, headers, 401);
  }
}

async function handleMe(request, headers) {
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    return jsonResponse({ error: 'No token provided' }, headers, 401);
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const users = await query(
      'SELECT id, email, first_name, last_name, role, status, avatar_url, last_login FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (!users.length) {
      return jsonResponse({ error: 'User not found' }, headers, 404);
    }

    const user = users[0];
    
    return jsonResponse({
      id: user.id,
      email: user.email,
      name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
      role: user.role,
      status: user.status,
      avatar: user.avatar_url,
      lastLogin: user.last_login
    }, headers);
  } catch (error) {
    return jsonResponse({ error: 'Invalid token' }, headers, 401);
  }
}

function jsonResponse(data, headers, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...headers,
      'Content-Type': 'application/json'
    }
  });
}