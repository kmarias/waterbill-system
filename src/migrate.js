// npm run migrate: apply every migration that has not run yet
const db = require('./db');

db.migrate.latest()
  .then(([, files]) => console.log(files.length ? 'Ran: ' + files.join(', ') : 'Already up to date'))
  .finally(() => db.destroy());
