# PayTm Backend

REST API for a PayTm-style peer-to-peer payments app. Handles user auth, account
balances, and money transfers between users.

Frontend repo: [PayTm-Frontend](https://github.com/KrishnaRastogi-1/PayTm-Frontend)

## Tech stack

- Node.js + Express 5
- TypeScript
- MongoDB with Mongoose
- Zod for request validation
- JWT for auth, bcrypt for password hashing

### Setup

```bash
git clone https://github.com/KrishnaRastogi-1/PayTm-Backend.git
cd PayTm-Backend
npm install
```

Create a `.env` file in the project root:

```
MONGOOSE_URL=your_mongodb_connection_string
JWT_SECRET=any_long_random_string
PORT=3000
```

The server will refuse to start if `MONGOOSE_URL` or `JWT_SECRET` is missing.

### Run locally

```bash
npm run dev
```

This compiles TypeScript and starts the server in one step. The API will be
available at `http://localhost:3000/api/v1`.

### Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Compile + run, for local development |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the already-compiled `dist/index.js` (used in production) |

## API routes

All routes are prefixed with `/api/v1`.

### User

| Method | Route | Auth required | Description |
|---|---|---|---|
| POST | `/user/signup` | No | Create an account, returns a JWT |
| POST | `/user/signin` | No | Log in, returns a JWT |
| PUT | `/user/update` | Yes | Update the logged-in user's password |
| GET | `/user/me` | Yes | Get the logged-in user's profile |
| GET | `/user/bulk?filter=` | No | Search users by first/last name |

### Account

| Method | Route | Auth required | Description |
|---|---|---|---|
| GET | `/account/balance` | Yes | Get the logged-in user's balance |
| POST | `/account/transfer` | Yes | Transfer money to another user, `{ to, amount }` |

Authenticated routes expect an `Authorization: Bearer <token>` header, with the
token returned from signup/signin.
