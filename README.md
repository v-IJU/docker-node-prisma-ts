# Node.js + Express + PostgreSQL + Prisma Starter

A clean and scalable boilerplate using:

- **Node.js + Express**
- **PostgreSQL**
- **Prisma ORM**
- **JWT Authentication**
- **Role-Based Access Control (RBAC)**
- **Nodemon (Auto Reload)**

This guide helps new developers set up the project quickly.

---

## 🚀 1. Clone the Project

```bash
git clone <YOUR_REPO_URL>
cd <PROJECT_FOLDER>
```

---

## ⚙️ 2. Install Dependencies

```bash
npm install
```

---

## 🔐 3. Environment Setup

Create a `.env` file:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/dbname?schema=public"
JWT_SECRET="your-secret-key"
PORT=4000
```

---

## 🗄️ 4. Create PostgreSQL Database (Windows CMD)

```bash
psql -U postgres -h localhost -p 5432
CREATE DATABASE myappdb;
\c myappdb
\dt
\q
```

---

## 🔧 5. Prisma Setup

### 🟢 **Initial Installation (first time only)**

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 🔄 **When you add or modify any model in `schema.prisma`**

```bash
npx prisma generate
npx prisma migrate dev --name update_schema
```

### ⚡ Quick sync without migration (dev only)

```bash
npx prisma db push
```

---

## 🌱 6. Seed the Database

```bash
npx prisma db seed
# For admin user seed:
node prisma/seed-admin.js
```

---

## ▶️ 7. Start Development Server

```bash
npm run dev
```

---

## ▶️ 8. Start Production Server

```bash
npm start
```

---

## 🔥 Prisma Tools (GUI)

```bash
npx prisma studio
```

---

## 📁 Project Structure

```
.
├── prisma
│   ├── schema.prisma
│   ├── seed.js
│   └── migrations/
├── src
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── utils/
│   └── server.js
└── package.json
```

---

## 🔐 Authentication Guide

Protected route:  
`/api/v1/user`

Headers required:

```
Authorization: Bearer <token>
```

---

## ✅ All Useful Commands (Quick Reference)

```bash
# install
npm install

# dev mode
npm run dev

# build / production
npm start

# prisma
npx prisma generate
npx prisma migrate dev --name init
npx prisma migrate dev --name update_schema
npx prisma db push
npx prisma studio

# seed
npx prisma db seed
node prisma/seed-admin.js

# postgres
psql -U postgres -h localhost -p 5432
```

---

## 🎉 Ready to Build!

This boilerplate is production-ready and easily extendable.
