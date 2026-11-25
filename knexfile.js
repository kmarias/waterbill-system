// Database settings come from one environment variable, DATABASE_URL:
//   sqlite://./dev.sqlite3                             (the default: a file)
//   mysql://waterbill:secret@127.0.0.1:3306/waterbill
//   postgres://waterbill:secret@127.0.0.1:5432/waterbill
const path = require('path');

const url = process.env.DATABASE_URL || 'sqlite://./dev.sqlite3';

function connectionFor(databaseUrl) {
  if (databaseUrl.startsWith('sqlite://')) {
    return {
      client: 'better-sqlite3',
      connection: { filename: databaseUrl.slice('sqlite://'.length) },
      useNullAsDefault: true,
    };
  }
  return { client: databaseUrl.startsWith('postgres') ? 'pg' : 'mysql2', connection: databaseUrl };
}

module.exports = { ...connectionFor(url), migrations: { directory: path.join(__dirname, 'migrations') } };
