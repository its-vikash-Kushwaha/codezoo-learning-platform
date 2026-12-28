# CodeZoo

CodeZoo is a gamified platform for learning computer science and programming through interactive lessons.

## Local development with hosted PostgreSQL

Install Node.js and npm. Create an empty PostgreSQL database with a provider such as [Neon](https://neon.com/docs/connect/connect-from-any-app). Copy its connection URI into the existing `server/.env` as `DATABASE_URL`. Use the provider's TLS settings and keep certificate verification enabled. With Neon, use `sslmode=verify-full` in place of `sslmode=require`. For pooled connections, put the direct URL in `DATABASE_URL_UNPOOLED` so schema migrations use the direct endpoint. See [server/.env.example](server/.env.example) for the other settings. Keep the connection URI and existing Google credentials in `server/.env`.

From the project root, run the following once to install dependencies and create the schema.

```sh
npm ci
npm --prefix server ci
npm --prefix server run db:migrate
```

Start the API and frontend in separate terminals.

```sh
npm --prefix server start
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and create an account. The API listens on port 3001 by default. The fresh database has no pre-created accounts. To grant an account administrator access, run the following in your PostgreSQL dashboard with its registered username, then sign out and back in.

```sql
UPDATE users SET is_admin = true WHERE username = 'your-registered-username';
```

Google sign-in uses the optional `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` settings. For Gemini answer explanations, set `API_KEY` in the frontend's root `.env.local`.

The commands above run the web app locally and connect it to a hosted database.
