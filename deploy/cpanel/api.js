// Start file for "Setup Node.js App" in cPanel. The hosting panel chooses the port.
const path = require('node:path');

process.env.NODE_ENV = 'production';
// The host may run several copies of the API, and they do not share memory.
process.env.CACHE_SECONDS ??= '0';
process.env.TRUST_PROXY ??= '1';
// Outside the "api" folder, so an update never touches the photos.
process.env.UPLOAD_DIR ??= path.join(__dirname, 'uploads');
require('./api/dist/server.js');
