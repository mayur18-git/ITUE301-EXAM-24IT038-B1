# SwiftParcel – Set A

## 1. Overview

SwiftParcel is a full-stack courier management application built with a React (Vite) frontend and an Express.js + MongoDB backend. Customers can register, book parcels, track status, and cancel bookings. Agents can update parcel status through a protected panel.

---

## 2. Backend – Run Instructions

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in your values:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

Seed the database (hubs + agent user):

```bash
npm run seed
```

Start the server:

```bash
npm start
# or
node server.js
```

API runs at `http://localhost:5000/api/v1`

---

## 3. Frontend – Run Instructions

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:5000
```

Start the dev server:

```bash
npm run dev
```

App runs at `http://localhost:5173`

---

## 4. MongoDB Setup

**Local:**
1. Install MongoDB Community Edition from https://www.mongodb.com/try/download/community
2. Start the service: `mongod --dbpath /data/db`
3. Set `MONGO_URI=mongodb://localhost:27017/swiftparcel` in `.env`

**Atlas (Cloud):**
1. Create a free cluster at https://cloud.mongodb.com
2. Add a database user and whitelist your IP
3. Copy the connection string and set it as `MONGO_URI` in `.env`

---

## 5. Richardson Maturity Model

**Level: Level 2 – Resources + HTTP Verbs + Status Codes**

This API uses distinct resource URIs (`/api/v1/parcels`, `/api/v1/hubs`, `/api/v1/auth`) with correct HTTP verbs (`GET`, `POST`, `PATCH`) and meaningful status codes (`201`, `400`, `401`, `403`, `404`, `409`). It does not include hypermedia links (HATEOAS) in responses, so it does not reach Level 3.

---

## 6. Bundle Size – Before vs After Lazy Loading

| Build         | Main Bundle (JS) | AgentPanel Chunk | Total JS  |
|---------------|-----------------|------------------|-----------|
| Before lazy   | BEFORE_SIZE kB  | (included above) | BEFORE_SIZE kB |
| After lazy    | 268.36 kB       | 0.24 kB          | 268.60 kB |

> `AgentPanel` is now a separate code-split chunk loaded only when an agent navigates to `/agent`, reducing the initial bundle parsed by non-agent users.

---

## 7. Cache Timing – GET /hubs

| Request | Type | Response Time (ms) |
|---------|------|--------------------|
| 1       | MISS | MISS_1 ms          |
| 2       | MISS | MISS_2 ms          |
| 3       | MISS | MISS_3 ms          |
| 4       | HIT  | HIT_1 ms           |
| 5       | HIT  | HIT_2 ms           |
| 6       | HIT  | HIT_3 ms           |
| **AVG MISS** |  | **AVG_MISS ms**    |
| **AVG HIT**  |  | **AVG_HIT ms**     |

> HIT responses are significantly faster than MISS responses because they are served directly from the in-process `node-cache` without a MongoDB round-trip; a PATCH to `/hubs/:id` invalidates the `hubs:all` key so the next GET always reflects the latest data.

---

## 8. Scaling Analysis

With 3 instances behind a load balancer, the current `node-cache` is **per-process**: a cache invalidation triggered by `PATCH /hubs/:id` only clears the cache on the instance that handled that request, leaving the other two instances serving stale data. The fix is to replace `node-cache` with **Redis** as a shared external cache so all instances read and invalidate the same store.

Similarly, the `EventEmitter`-based `parcelEvents` and `notificationListener` exist only inside the process that handled the request. If that process crashes, the notification is lost, and other instances never see the event. The fix is to replace the in-process emitter with a **message queue** (BullMQ, RabbitMQ, or Kafka): the booking handler publishes a job, and a dedicated worker process consumes it reliably across restarts and instances.

Both issues stem from the same root cause: **in-memory state inside the server process**. Stateless service design requires all shared state (cache, queues, sessions) to be **externalized** to dedicated infrastructure so any instance can handle any request interchangeably.
