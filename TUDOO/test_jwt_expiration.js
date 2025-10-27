// Test JWT token expiration
require('dotenv').config({
  path: require('path').join(__dirname, '..', '.env'),
  silent: true,
});

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

// Generate a token with 1 hour expiration
const token = jwt.sign({ id: 1, email: 'test@example.com' }, JWT_SECRET, {
  expiresIn: '1h',
});

console.log('Generated token:', token);

// Verify the token
jwt.verify(token, JWT_SECRET, (err, decoded) => {
  if (err) {
    console.error('Token verification failed:', err.message);
    return;
  }
  
  console.log('Token verified successfully');
  console.log('Decoded token:', decoded);
  console.log('Expires at:', new Date(decoded.exp * 1000));
  console.log('Current time:', new Date());
  console.log('Time until expiration (ms):', (decoded.exp * 1000) - Date.now());
});