# Online Learning Backend

# built with:

- PostgreSQL + Knex migrations 
- PostGraphile to auto-generate a GraphQL API from the database schema  
- Express + Apollo Server to mount PostGraphile and allow custom logic/middleware  

## Setup & Running Locally

1. **Clone the repo**

   ```bash
   git clone https://github.com/Dhanushanandan/Online_Learning.git
   cd Online_Learning
   ```

2. **Create PostgreSQL database**

   Example:
   ```bash
   createdb online_learning
   # or inside psql: CREATE DATABASE online_learning;
   ```

3. **Configure environment variables**

   ```
   DATABASE_URL=postgres://<user>:<password>@<host>:<port>/online_learning
   PORT=5000
   ```

4. **Install dependencies**

   ```bash
   npm install
   ```

5. **Run migrations**

   ```bash
   npm run migrate
   ```

6. **Start the server**

   ```bash
   npm run dev
   ```

   After this, you should have:

   - PostGraphile UI (GraphiQL) at `http://localhost:5000/postgraphile`  
   - Apollo GraphQL endpoint at `http://localhost:5000/graphql`  

---

## Test the API

Test with the given queries in the query folder

---
## References


- [Database Management: Knex.js + PostgreSQL (Udemy)](https://www.udemy.com/course/database-management-knexjs-postgresql/?couponCode=MT250923G1)  
- [Knex + PostgreSQL Database Evolution (Rexav LLP)](https://rexavllp.com/knex-postgresql-database-evolution/)  
- [Knex Migrations & Seeds with PostgreSQL (Heady)](https://www.heady.io/blog/knex-migration-for-schema-and-seeds-with-postgresql)  
- YouTube Tutorial: z4qpc6yOtoY — example Knex / PostgreSQL usage  
- YouTube Tutorial: AsVN_zm7lVM — demonstration of GraphQL + PostGraphile usage  
- “Let’s create a federation schema with PostGraphile and GraphQL Tools” (Medium article) — using federation layers with PostGraphile  
- [Apollo Server documentation](https://www.apollographql.com/docs/apollo-server)  
- [PostGraphile documentation](https://www.graphile.org/postgraphile/)  
- YouTube Tutorial: eDZO8z1qw3k — PostGraphile / GraphQL demo  
- YouTube Tutorial: DSYTU9xb1i4 — Node / GraphQL tutorials  
