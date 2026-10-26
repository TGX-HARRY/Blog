// data/seedUsers.js
// Simple seed file that re-exports the persisted users JSON.
// This enables the User model to initialize the data store from the JSON file.

module.exports = require('./users.json');
