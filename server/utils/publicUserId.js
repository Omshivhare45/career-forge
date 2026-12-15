const { createHash } = require('node:crypto');

// Stable for existing accounts too, without exposing the database key.
module.exports = id => 'CF-' + createHash('sha256').update(String(id)).digest('hex').slice(0, 16).toUpperCase();
