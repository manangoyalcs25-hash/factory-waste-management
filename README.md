# Factory Waste Management — Full-Stack MVP

A complete full-stack industrial circular economy dashboard with a **React 19 + TypeScript + Vite** frontend and an **Express + TypeScript + Prisma (SQLite)** backend.

---

## Architecture

```
factory-waste-management-mvp/
├── server/                     # Backend Express REST API
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema (User, Company, MaterialInventory, Order, WasteLog)
│   │   ├── seed.ts             # Seed initial demo data
│   │   └── dev.db              # SQLite Database
│   ├── src/
│   │   ├── config/             # Environment configuration
│   │   ├── controllers/        # Auth, Company, Inventory, Order, Analytics controllers
│   │   ├── middlewares/        # JWT Authentication & error handling
│   │   ├── routes/             # API routes (/api/auth, /api/companies, /api/inventory, /api/orders, /api/analytics)
│   │   └── index.ts            # Server entry point
│   ├── package.json
│   └── tsconfig.json
├── src/                        # Frontend React + TypeScript
│   ├── App.tsx                 # Dashboard, Companies, Inventory, Orders, Analytics views
│   ├── api.ts                  # Typed client service with automatic mock fallback
│   ├── styles.css              # Industrial dark-green enterprise styling
│   └── main.tsx
├── vite.config.ts              # Configured with proxy for /api -> http://localhost:5000
├── package.json                # Root scripts to orchestrate frontend & backend
└── firebase.json               # Firebase Hosting configuration
```

---

## Getting Started

### 1. Start the Backend API (Port 5000)
From the root folder:
```bash
npm run server
```
Or navigate into `server/`:
```bash
cd server
npm run dev
```

### 2. Start the Frontend Dev Server (Port 5173)
In another terminal:
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## Database & Prisma Commands

The backend uses **SQLite** via Prisma with zero external database dependencies required.

* **Seed Demo Data**:
  ```bash
  npm run server:seed
  ```
* **Open Prisma Studio (Visual DB GUI)**:
  ```bash
  npm run server:studio
  ```
* **Push Schema Updates**:
  ```bash
  cd server && npx prisma db push
  ```

---

## API Endpoints

### Analytics & KPIs
* `GET /api/analytics/metrics` — Dashboard totals, 6-month circular economy trends, and industry category breakdown.

### Materials & Inventory
* `GET /api/inventory` — List all factory waste materials (supports `?category=`, `?search=`).
* `GET /api/inventory/:id` — Get single material details.
* `POST /api/inventory` — Create new scrap material listing (auth required).
* `PUT /api/inventory/:id` — Update listing (auth required).
* `DELETE /api/inventory/:id` — Delete listing (auth required).

### Orders & Transactions
* `GET /api/orders` — List orders (supports `?status=`, `?search=`).
* `GET /api/orders/:id` — Get order by ID.
* `POST /api/orders` — Create a waste exchange order (auth required).
* `PATCH /api/orders/:id/status` — Update order status (Pending, In Transit, Delivered, Cancelled).

### Companies & Partners
* `GET /api/companies` — List industrial companies and recyclers (supports `?type=`, `?industry=`, `?search=`).
* `GET /api/companies/:id` — Company profile with inventories and waste logs.
* `POST /api/companies` — Register new company profile.

### Authentication & Users
* `POST /api/auth/register` — Register a new account (`FACTORY_OWNER`, `RECYCLER`, or `ADMIN`).
* `POST /api/auth/login` — Login and receive JWT bearer token.
* `GET /api/auth/me` — Current user profile.

---

## Seed Accounts

| Email | Password | Role | Organization |
| :--- | :--- | :--- | :--- |
| `admin@factorywaste.com` | `password123` | `ADMIN` | System Administration |
| `rajesh@ecotextiles.com` | `password123` | `FACTORY_OWNER` | EcoTextiles Manufacturing |
| `anita@polymelt.com` | `password123` | `RECYCLER` | PolyMelt Circular Plastics |
