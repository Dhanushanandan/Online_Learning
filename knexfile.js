require('dotenv').config();

module.exports = {
  development: {
    client: 'pg',
    connection: process.env.DATABASE_URL || 'postgres://localhost:5432/online_learning',
    migrations: { directory: './migrations' },
    seeds: { directory: './seeds' }
  }
};
