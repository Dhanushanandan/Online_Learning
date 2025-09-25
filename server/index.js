// server/index.js
require('dotenv').config();
const express = require('express');
const { postgraphile, createPostGraphileSchema } = require('postgraphile');
const { ApolloServer } = require('apollo-server-express');
const { Pool } = require('pg');
const cors = require('cors');
const morgan = require('morgan');

const DATABASE_URL = process.env.DATABASE_URL;
const PORT = process.env.PORT || 5000;

async function start() {
  if (!DATABASE_URL) throw new Error('DATABASE_URL not set in .env');

  // single pool for the whole app
  const pgPool = new Pool({ connectionString: DATABASE_URL });

  const app = express();
  app.use(cors());
  app.use(morgan('dev'));

  // mount PostGraphile middleware at /postgraphile (GraphiQL + API)
  app.use(
    '/postgraphile',
    postgraphile(pgPool, 'public', {
      graphiql: true,
      enhanceGraphiql: true,
      watchPg: true,
    })
  );

  // build schema once and reuse in Apollo
  const schema = await createPostGraphileSchema(pgPool, 'public', {});

  // Apollo server: attach pgClient per-request and manage a transaction
  const apolloServer = new ApolloServer({
    schema,
    context: async ({ req }) => {
      // acquire a client and start a transaction so PostGraphile can use savepoints
      const pgClient = await pgPool.connect();
      try {
        await pgClient.query('BEGIN');
      } catch (err) {
        // if BEGIN fails, release and rethrow
        try { pgClient.release(); } catch(_) {}
        throw err;
      }
      // debug log
      console.log('Acquired pgClient and started transaction for request, pid=', pgClient.processID);

      // return context containing pgClient (PostGraphile expects context.pgClient)
      return { req, pgPool, pgClient };
    },
    plugins: [
      {
        // This will run after the response is ready to be sent
        async requestDidStart() {
          return {
            async willSendResponse(requestContext) {
              const ctx = requestContext.context;
              if (!ctx || !ctx.pgClient) return;

              const pgClient = ctx.pgClient;
              const hadErrors = !!(requestContext.errors && requestContext.errors.length);

              try {
                if (hadErrors) {
                  console.log('Errors detected during GraphQL operation — rolling back transaction.');
                  await pgClient.query('ROLLBACK');
                } else {
                  await pgClient.query('COMMIT');
                }
              } catch (err) {
                console.error('Error committing/rolling back transaction:', err);
                // best-effort attempt to rollback if commit failed
                try { await pgClient.query('ROLLBACK'); } catch (_) {}
              } finally {
                try {
                  pgClient.release();
                  console.log('Released pgClient for request, pid=', pgClient.processID);
                } catch (err) {
                  console.error('Error releasing pgClient:', err);
                }
              }
            }
          };
        }
      }
    ]
  });

  await apolloServer.start();
  apolloServer.applyMiddleware({ app, path: '/graphql' });

  app.get('/', (req, res) => res.send('Online Learning Backend - PostGraphile + Apollo'));

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
    console.log(`PostGraphile GraphiQL: http://localhost:${PORT}/postgraphile/graphiql`);
    console.log(`Apollo GraphQL: http://localhost:${PORT}/graphql`);
  });
}

start().catch((err) => {
  console.error('Server failed to start', err);
  process.exit(1);
});
