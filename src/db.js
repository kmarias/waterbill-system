// One shared connection pool for the whole app
module.exports = require('knex')(require('../knexfile'));
