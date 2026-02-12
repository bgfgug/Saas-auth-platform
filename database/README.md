# 🚀 Prisma Multi-Schema Setup – Auth + Commerce (Production‑Ready)

This project demonstrates a **production‑ready Prisma setup** with **two separate schemas** for **authentication** and **commerce** domains, sharing the same PostgreSQL database.  
PostgreSQL is the **single source of truth**; Prisma schemas define the structure and generate type‑safe clients.

---

## 📁 Folder Structure

```
prisma/
├── auth/
│   └── schema.prisma          # Auth domain – owns "users" table + RBAC, sessions, etc.
└── commerce/
    └── schema.prisma          # Commerce domain – reads "users" table, owns orders, products, etc.

src/
├── generated/
│   ├── auth-client/           # Generated Prisma client for auth schema
│   └── commerce-client/       # Generated Prisma client for commerce schema
├── infrastructure/
│   └── prisma/
│       ├── authClient.ts      # Singleton instance of auth PrismaClient
│       └── commerceClient.ts  # Singleton instance of commerce PrismaClient
└── ... (your application code)
```

---

## 🧠 Architecture Philosophy

- **PostgreSQL is the single source of truth** – all data lives in the database.
- **Prisma schemas describe the database structure** – tables, indexes, constraints, extensions.
- **Migrations** are generated from Prisma schemas and applied to the database.
- **Two Prisma clients** – each domain gets its own generated client with **only the models it needs**.
- **Auth schema owns the `users` table** – it creates and manages it.
- **Commerce schema duplicates the `User` model** (scalar fields only) **only to enable Prisma relations** – it **never** creates or alters the `users` table.

---

## 📜 Auth Schema (`prisma/auth/schema.prisma`)

This schema is the **authoritative source** for the `User` table and all authentication‑related models:

- `User`, `Role`, `Permission`, `Session`, `Device`, `OtpRecord`, `AuditLog`, `IpBlacklist`
- Full RBAC, session management, OTP, audit logging
- Uses `@db.Uuid`, `@db.Timestamptz`, `@db.JsonB` – production‑grade type safety
- Migrations **must be run from this schema only** for auth tables.

```prisma
generator client {
  provider = "prisma-client-js"
  output   = "../../src/generated/auth-client"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ... full schema (see provided file)
```

---

## 🛒 Commerce Schema (`prisma/commerce/schema.prisma`)

This schema defines **all commerce‑domain models** and **duplicates the scalar fields of the `User` model** to enable relations like `Order.user` and `Vendor.user`.

- **Enums**: `OrderStatus`, `PaymentStatus`, `PaymentMethod`, `NotificationType`, `DiscountType`
- **Models**: `Vendor`, `Product`, `Driver`, `Order`, `OrderItem`, `Payment`, `Cart`, `CartItem`, `Wishlist`, `WishlistItem`, `Discount`, `Notification`, `OutboxEvent`
- **PostGIS extension** enabled for geospatial queries.
- **GIN indexes** on `Json? @db.JsonB` fields for fast JSONB queries.
- **Soft delete** (`deletedAt`) on all major entities.
- **Foreign key indexes** on every relation field.
- **Explicit `@@map` / `@map`** for snake_case table/column names.

```prisma
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
  output          = "../../src/generated/commerce-client"
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  extensions = [postgis]   // Enables PostGIS
}

// ... full schema (see provided file)
```

### ⚠️ Important: Commerce `User` Model

```prisma
model User {
  id                String    @id @default(uuid()) @db.Uuid
  email             String    @unique @db.VarChar(255)
  passwordHash      String    @map("password_hash") @db.VarChar(255)
  // ... all scalar fields exactly as in auth schema
  // ... commerce relations
  vendors       Vendor[]
  drivers       Driver[]
  orders        Order[]
  cart          Cart?
  wishlist      Wishlist?
  notifications Notification[]

  @@map("users")
}
```

- **Auth‑specific relations** (`sessions`, `otpRecords`, `devices`, etc.) are **omitted** because those models are not defined in the commerce schema.
- This is **intentional** – the commerce client should not manage authentication.

---

## 🔧 Generating Prisma Clients

Add these scripts to your `package.json`:

```json
"scripts": {
  "prisma:generate:auth": "prisma generate --schema=prisma/auth/schema.prisma",
  "prisma:generate:commerce": "prisma generate --schema=prisma/commerce/schema.prisma",
  "prisma:migrate:auth": "prisma migrate dev --schema=prisma/auth/schema.prisma",
  "prisma:migrate:commerce": "prisma migrate dev --schema=prisma/commerce/schema.prisma --create-only"
}
```

Generate both clients:

```bash
npm run prisma:generate:auth
npm run prisma:generate:commerce
```

---

## 🗃️ Migration Strategy

### ✅ Auth Migrations

Auth schema **owns** the `users` table. Run migrations normally:

```bash
npm run prisma:migrate:auth
```

This will create/update the `users` table and all auth‑related tables.

### ⚠️ Commerce Migrations – **CRITICAL**

**Never** run a raw commerce migration without **manually editing the generated SQL** to remove the `CREATE TABLE "users"` statement.

**Step‑by‑step:**

1. Create a migration file (without applying it):
   ```bash
   npm run prisma:migrate:commerce
   ```
   This creates a new migration folder under `prisma/commerce/migrations/`.

2. Open the generated `.sql` file and **delete the entire block** that creates the `users` table.
   - Keep all `CREATE TABLE` statements for commerce models (`vendors`, `products`, etc.).
   - Keep `ALTER TABLE` and `CREATE INDEX` statements.

3. Apply the migration:
   ```bash
   prisma migrate deploy --schema=prisma/commerce/schema.prisma
   ```

**Why?**  
The commerce schema duplicates the `User` model only for type‑safe relations. If you run the migration as‑is, Prisma will attempt to **drop and recreate** the `users` table – **erasing all user data**. This manual step is the **safeguard**.

---

## 🔬 Technical Critique & Production Refinements

While the current design is excellent and follows best practices, there are a few "Real World" friction points to address for a truly robust production environment.

---

### 1️⃣ The "User" Synchronization Headache

**Risk:**  
Your strategy of duplicating the `User` model in the Commerce schema and manually editing SQL migrations is clever but **dangerous**.  
One tired developer runs `npx prisma migrate dev` on the commerce schema without editing the SQL, and your `users` table (and all its data) is dropped.  
**This is a single point of human error.**

**✅ Production Alternatives:**

| Approach | Description | Pros | Cons |
|----------|-------------|------|------|
| **Shared "Core" Schema** | Define `User` in a third schema (`core`), then import it into both `auth` and `commerce` using Prisma's `@@schema("core")` or a tool like `prisma-merge`. | No duplication, single source of truth. | Adds tooling complexity; `prisma-merge` is community-maintained. |
| **Read‑Only `User` View** | In commerce schema, define `User` as a **view** instead of a table. Create the view in a migration that references the real `users` table. | Prevents accidental drops; no table creation in commerce migrations. | Cannot define relations directly on views (workaround: use `@@ignore` and manually join). |
| **Manual Guardrails + CI** | Keep your current approach, but add **automated checks** in CI/CD that reject commerce migrations containing `CREATE TABLE "users"`. | Simple, no extra tooling. | Still relies on manual editing locally, but catches mistakes before production. |

**✅ Recommended Solution for This Project:**  
**Keep the current approach** (duplicate model + manual SQL edit), but **add a CI script** that scans all commerce migration SQL files and fails the build if `CREATE TABLE "users"` is present.

**Example GitHub Action step:**
```yaml
- name: Check commerce migrations for users table creation
  run: |
    if grep -q "CREATE TABLE.*users" prisma/commerce/migrations/**/migration.sql; then
      echo "❌ Commerce migration contains CREATE TABLE users. Edit the migration and remove it."
      exit 1
    fi
```

---

### 2️⃣ Soft Deletes – Prisma’s Achilles’ Heel

**Current state:**  
You’ve added `deletedAt` to all major models – excellent for data retention.  
**Warning:** Prisma does **not** natively support soft deletes in its query engine.  
You will have to remember to add `where: { deletedAt: null }` to **every** query, or write a middleware/extension to handle it globally.

**✅ Production Solution – Prisma Middleware:**

Create a global middleware that automatically excludes soft‑deleted records unless explicitly requested.

```ts
// src/infrastructure/prisma/commerceClient.ts
import { PrismaClient } from '../../generated/commerce-client';

export const commercePrisma = new PrismaClient();

// Middleware for soft deletes
commercePrisma.$use(async (params, next) => {
  // Exclude soft-deleted records for findUnique, findFirst, findMany
  if (['findUnique', 'findFirst', 'findMany', 'count', 'aggregate'].includes(params.action)) {
    const model = params.model;
    // Add deletedAt: null condition if model has a deletedAt field
    if (model && hasDeletedAtField(model)) {
      if (!params.args) params.args = {};
      if (!params.args.where) params.args.where = {};
      if (params.args.where.deletedAt === undefined) {
        params.args.where.deletedAt = null;
      }
    }
  }
  return next(params);
});
```

For a more robust solution, use a dedicated library like [`prisma-soft-delete-middleware`](https://www.npmjs.com/package/prisma-soft-delete-middleware).

**✅ Alternative – Database Views:**  
Create a view for each table that filters out `deleted_at IS NOT NULL`, and query the view instead of the base table.  
This shifts the responsibility to the database, but Prisma cannot model views natively (requires `@@ignore` and raw SQL).

**✅ Recommendation:**  
Implement **Prisma middleware** for immediate, application‑wide soft delete filtering.

---

### 3️⃣ Geographic Data – True Spatial Indexing with PostGIS

**Current state:**  
You enabled PostGIS but used `Float` columns for latitude/longitude.  
While this works, **you are not leveraging PostGIS’s spatial indexing (GiST)**.  
Queries like "find nearby drivers" will be slow as the dataset grows because `Float` comparisons cannot use a spatial index effectively.

**✅ Production Solution – PostGIS Geography Type:**

Define your location columns as **`geography(Point, 4326)`** using Prisma’s `Unsupported` type.

```prisma
model Driver {
  id                String   @id @default(uuid()) @db.Uuid
  userId            String   @unique @map("user_id") @db.Uuid
  location          Unsupported("geography(Point, 4326)")? @map("location")
  // ... other fields
}
```

Then in a **custom migration** (after enabling PostGIS), add a `GIST` index:

```sql
CREATE INDEX idx_drivers_location ON drivers USING GIST (location);
```

**Querying with raw SQL:**
```ts
const nearbyDrivers = await commercePrisma.$queryRaw`
  SELECT id, 
         ST_Distance(location, ST_MakePoint(${lon}, ${lat})::geography) AS distance
  FROM drivers
  WHERE ST_DWithin(location, ST_MakePoint(${lon}, ${lat})::geography, ${radius})
  ORDER BY distance
`;
```

**Why this matters:**  
- `ST_DWithin` on `geography` columns uses the **GiST index** – <10ms for millions of rows.  
- `Float`‑based distance calculations require full table scans – seconds or minutes.

**✅ Recommendation:**  
Replace `currentLatitude` and `currentLongitude` with a single `location` column of type `geography(Point, 4326)`.  
Add a GiST index. Update your application code to use raw SQL for geospatial queries.

---

## 🧪 Raw SQL Queries – Keeping PostgreSQL as the Single Source of Truth

Prisma’s generated client covers 95% of use cases. When you need **complex queries** that Prisma cannot express, use **raw SQL** via `$queryRaw` / `$executeRaw`.

### ✅ When to Use Raw SQL

| Scenario                              | Example                                                                 |
|---------------------------------------|-------------------------------------------------------------------------|
| **JSONB containment (`@>`)**          | `SELECT * FROM products WHERE metadata @> '{"brand": "Nike"}'`          |
| **PostGIS geospatial functions**      | `ST_DWithin`, `ST_Distance` (after migrating to `geography` type)      |
| **Full‑text search**                 | `to_tsvector @@ plainto_tsquery`                                       |
| **Window functions / CTEs**           | `ROW_NUMBER() OVER ...`, recursive CTEs                                |
| **Bulk operations with complex logic**| Conditional updates across multiple tables                             |

### 📌 Examples

#### 1. JSONB Containment (uses GIN index)

```ts
import { commercePrisma } from '../infrastructure/prisma/commerceClient';

const featuredProducts = await commercePrisma.$queryRaw`
  SELECT id, name, price
  FROM products
  WHERE metadata @> ${JSON.stringify({ featured: true })}
  AND is_active = true
  AND deleted_at IS NULL
`;
```

#### 2. PostGIS – Find nearby drivers (with geography column)

```ts
const nearbyDrivers = await commercePrisma.$queryRaw`
  SELECT id, 
         ST_Distance(location, ST_MakePoint(${lon}, ${lat})::geography) AS distance
  FROM drivers
  WHERE ST_DWithin(location, ST_MakePoint(${lon}, ${lat})::geography, ${radius})
  AND is_available = true
  AND deleted_at IS NULL
  ORDER BY distance
`;
```

#### 3. Full‑Text Search on Products

```ts
const results = await commercePrisma.$queryRaw`
  SELECT id, name,
         ts_rank_cd(
           to_tsvector('english', name || ' ' || coalesce(description, '')),
           plainto_tsquery('english', ${searchTerm})
         ) AS rank
  FROM products
  WHERE to_tsvector('english', name || ' ' || coalesce(description, '')) @@
        plainto_tsquery('english', ${searchTerm})
  AND is_active = true
  AND deleted_at IS NULL
  ORDER BY rank DESC
  LIMIT 20
`;
```

### 🧹 Best Practices for Raw SQL

- **Always use tagged template literals** – Prisma automatically escapes parameters.
- **Wrap raw queries in repository/service functions** – keep business logic clean.
- **Type the result** – use `Prisma.Sql` and generics:

  ```ts
  import { Prisma } from '@prisma/client';

  const sql = Prisma.sql`SELECT ...`;
  const users = await commercePrisma.$queryRaw<User[]>(sql);
  ```

- **Never use raw SQL to create/alter tables** – that’s what Prisma migrations are for.

---

## 🧱 Application Code Integration

### Prisma Client Singletons

`src/infrastructure/prisma/authClient.ts`:

```ts
import { PrismaClient } from '../../generated/auth-client';

export const authPrisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' 
    ? ['query', 'info', 'warn', 'error'] 
    : ['error'],
});
```

`src/infrastructure/prisma/commerceClient.ts` (with soft delete middleware):

```ts
import { PrismaClient } from '../../generated/commerce-client';

export const commercePrisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' 
    ? ['query', 'info', 'warn', 'error'] 
    : ['error'],
});

// Soft delete middleware
const softDeleteModels = ['Vendor', 'Product', 'Driver', 'Order', 'Discount', 'Notification'];

commercePrisma.$use(async (params, next) => {
  if (['findUnique', 'findFirst', 'findMany', 'count', 'aggregate'].includes(params.action)) {
    if (params.model && softDeleteModels.includes(params.model)) {
      if (!params.args) params.args = {};
      if (!params.args.where) params.args.where = {};
      if (params.args.where.deletedAt === undefined) {
        params.args.where.deletedAt = null;
      }
    }
  }
  return next(params);
});
```

### Service Example – Creating an Order with Transaction

```ts
import { commercePrisma } from '../infrastructure/prisma/commerceClient';

async function createOrder(userId: string, vendorId: string, items: CartItem[]) {
  return await commercePrisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        userId,
        vendorId,
        totalAmount: computeTotal(items),
        finalAmount: computeFinal(items),
        deliveryAddress: '...',
        deliveryLatitude: 0,
        deliveryLongitude: 0,
      },
    });

    await tx.orderItem.createMany({
      data: items.map(item => ({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.price * item.quantity,
      })),
    });

    await tx.cartItem.deleteMany({
      where: { cart: { userId } },
    });

    return order;
  });
}
```

---

## 🔐 Security & Best Practices

1. **Never use the commerce client for authentication** – it lacks auth‑specific relations and is not designed for it.
2. **Always edit commerce migrations** – remove the `CREATE TABLE "users"` statement.
3. **Use `@db.JsonB` and GIN indexes** for queryable JSON fields – already done in the schema.
4. **Always use parameterised raw queries** – never concatenate user input into SQL strings.
5. **Keep your Prisma CLI and client versions in sync** – avoid unexpected behaviour.
6. **Run `prisma migrate deploy` in production** – never `prisma migrate dev`.

---

## 🌍 Environment Variables

Create a `.env` file:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"
```

Both schemas use the same `DATABASE_URL`.

---

## 🚀 Development Workflow (Refined)

1. **Define or modify models** in the appropriate schema.
2. **Generate migrations** for the auth schema as usual.
3. **Generate migrations** for the commerce schema **with `--create-only`**.
4. **Edit the commerce migration SQL** to remove `users` table creation.
5. **Apply both migrations** (auth first, then commerce).
6. **Generate clients** for both schemas.
7. **Use the clients** in your application code.

**Optional but recommended:**  
Add a CI check that scans commerce migration files for `CREATE TABLE "users"`.

---

## ❓ FAQ

**Q: Why duplicate the `User` model in commerce schema?**  
**A:** To enable Prisma relations (`Order.user`, `Vendor.user`) with full type safety. The commerce client needs to know about the `User` table’s columns and the foreign key relationships.

**Q: What if I accidentally run an unmodified commerce migration?**  
**A:** It will **drop and recreate** the `users` table – losing all user data. **Always edit commerce migrations** before applying them. Use a CI check to prevent this.

**Q: Can I query the `User` table from the commerce client for read‑only purposes?**  
**A:** Yes – it’s safe and intended. Example: `commercePrisma.user.findUnique({ where: { id } })`.

**Q: How do I handle cross‑domain transactions (e.g., create user + order)?**  
**A:** Since you have separate clients, you cannot use a single Prisma transaction. Options:  
- Use database‑level transactions with raw SQL: `BEGIN; ... COMMIT;`  
- Use the outbox pattern (already defined as `OutboxEvent`) for eventual consistency.

**Q: Is this setup production‑ready?**  
**A:** Yes, with careful migration handling and the refinements above (CI checks, soft delete middleware, PostGIS geography). It is used in many large‑scale applications to maintain bounded contexts while sharing a database.

---

## 📚 Additional Resources

- [Prisma Official Docs](https://www.prisma.io/docs/)
- [Prisma Raw Queries](https://www.prisma.io/docs/concepts/components/prisma-client/raw-database-access)
- [PostGIS with Prisma](https://www.prisma.io/docs/guides/database/postgresql/postgis)
- [Multi-schema Prisma Setup](https://www.prisma.io/docs/guides/database/advanced-database-tasks/multi-schema)
- [Prisma Soft Delete Middleware](https://www.prisma.io/docs/concepts/components/prisma-client/middleware/soft-delete-middleware)

---

**Now you have a truly production‑ready Prisma multi‑schema setup with PostgreSQL as the single source of truth – hardened against human error, optimized for geospatial queries, and fully type‑safe.**  
Happy coding! 🎯