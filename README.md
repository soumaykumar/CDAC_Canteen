# Campus Crave — CDAC Canteen Management System

A full-stack **Final Year Project** for managing campus canteen food ordering, wallet payments, order tracking, student feedback, and canteen administration.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite, React Router DOM, Tailwind CSS + Custom CSS |
| **Backend** | Java 21, Spring Boot 3.4.3, Spring Web (REST API), Spring Data JPA (Hibernate), Bean Validation, BCrypt Password Hashing |
| **Database** | MySQL 8 (primary) · H2 file database (optional zero-setup demo profile) |

> Designed with clean, beginner-friendly **Controller → Service → Repository → Entity** architecture so every file is easy to read, explain, and present during viva. No over-engineered patterns like microservices, Kafka, Redis, or complex JWT filter chains.

---

## Key Features

### Student Portal
- **Register / Login / Forgot Password** for `PG Diploma`, `MCA`, and `MBA` students (BCrypt-hashed passwords + UUID session token via `X-Auth-Token` header)
- **Live Home Page** displaying Today's Specials pulled directly from the database with quick Add to Cart
- **Live Menu Page** with category filtering, real-time search (synced with Navbar search bar), stock badges, and persistent shopping cart (`CartContext`)
- **Cart & Checkout** supporting:
  - **Campus Wallet** (auto-deducts balance & records transaction)
  - **UPI Payment (Demo)**
  - **Cash at Counter**
- **My Orders** with live auto-refreshing status tracker (`Placed → Preparing → Ready → Completed`), date/status filters, printable **Invoice**, and self-service **Order Cancellation** (instant automatic refund for wallet-paid orders)
- **Campus Wallet** with live balance summary, quick demo top-up (`₹10–₹5,000`), and full credit/debit transaction history
- **Student Profile** & **Account Settings** (edit name/email/phone and change password in database)
- **Feedback System** (1–5 star ratings, category, comment, and view Admin replies)

### Admin Portal
- **Admin Login & Registration** protected by an invitation code (`CDAC2026` in `application.properties`)
- **Live Dashboard** with real KPIs calculated from MySQL (Total Revenue, Today's Orders, Active Kitchen Orders, Registered Students, Avg. Order Value, Average Rating)
- **Analytics** with 7-day daily revenue bar chart, revenue by category, payment method breakdown, and top-selling items
- **Order Management** with search, status filters, and live status dropdown updates (auto-refunds wallet on cancellation, auto-marks cash as paid on completion)
- **Menu Management** (full Add / Edit / Delete CRUD, stock availability toggle, Today's Special toggle, image selection)
- **Student Directory** showing registered students, wallet balance, total orders, and total spent
- **Feedback Management** to review student ratings and post admin replies
- **Admin Settings** (update profile & change password)

---

## Project Structure

```
CDAC_Canteen/
├── backend/                  # Java 21 + Spring Boot 3.4.3 REST API (Maven Wrapper included)
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/main/
│       ├── java/com/cdac/canteen/
│       │   ├── config/       # CorsConfig, PasswordConfig, DataInitializer
│       │   ├── controller/   # Home, Student, Menu, Order, Wallet, Feedback, Admin
│       │   ├── dto/          # Request DTOs with Jakarta Bean Validation
│       │   ├── entity/       # Student, Admin, MenuItem, CanteenOrder, OrderItem, WalletTransaction, Feedback
│       │   ├── exception/    # ApiException, GlobalExceptionHandler
│       │   ├── repository/   # Spring Data JPA repositories
│       │   └── service/      # AuthHelper, StudentService, MenuService, OrderService, WalletService, FeedbackService, AdminService
│       └── resources/
│           ├── application.properties      # MySQL default config
│           └── application-h2.properties   # Optional H2 quick-demo config
├── frontend/                 # React 19 + Vite UI
│   └── src/
│       ├── api/api.js        # Centralized fetch wrapper + session helpers
│       ├── context/          # CartContext (shared across Navbar, Home, Menu, Cart)
│       ├── utils/            # foodImages.js mapping DB imageKey to local assets
│       ├── components/       # Navbar, Footer, AppRoutes
│       └── pages/            # Student & Admin pages
└── database/
    └── schema.sql            # Reference MySQL schema
```

---

## Demo Accounts (Auto-Seeded on First Run)

| Role | Login Credentials |
| --- | --- |
| **Student** | Category: `PG Diploma` · PRN: `PGD2026001` · Password: `Student@123` (Wallet: ₹500) |
| **Student 2** | Category: `MCA` · Enrollment: `MCA2026012` · Password: `Student@123` (Wallet: ₹300) |
| **Admin** | Email: `admin@cdac.in` · Password: `Admin@123` |
| **Admin Invite Code** | `CDAC2026` (for creating additional admin accounts) |

---

## How to Run Locally

### Prerequisites
- **Java 21 (JDK 21)** installed
- **Node.js 18+** and **npm**
- **MySQL 8** (optional if using the H2 demo profile below)

### 1. Start the Spring Boot Backend (`http://localhost:8080`)

**Option A — With MySQL (Recommended for final submission):**
1. Open [backend/src/main/resources/application.properties](backend/src/main/resources/application.properties) and update `spring.datasource.password` with your local MySQL `root` password.
2. Run inside `backend/`:
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
   Hibernate automatically creates the `campus_crave` database, tables, and initial seed data.

**Option B — Quick Demo with H2 (No MySQL password needed):**
```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=h2"
```
H2 console is available at `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:file:./data/campus_crave_db`, user: `sa`, empty password).

### 2. Start the React Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

### 3. Run Automated Backend Tests
```powershell
cd backend
.\mvnw.cmd test
```

---

## REST API Overview

| Group | Method & Endpoint | Description |
| --- | --- | --- |
| Health | `GET /` | Backend health check |
| Student Auth | `POST /api/users/register`, `POST /api/users/login`, `POST /api/users/logout`, `POST /api/users/forgot-password` | Account lifecycle |
| Student Profile | `GET /api/users/me`, `PUT /api/users/profile`, `PUT /api/users/change-password` | Profile & password |
| Menu (Public) | `GET /api/menu`, `GET /api/menu/{id}` | Browse & search menu |
| Orders | `POST /api/orders`, `GET /api/orders/my`, `PATCH /api/orders/{id}/cancel` | Order placement & tracking |
| Wallet | `GET /api/wallet`, `POST /api/wallet/add` | Balance & top-up |
| Feedback | `GET /api/feedback/my`, `POST /api/feedback` | Ratings & reviews |
| Admin Auth | `POST /api/admin/register`, `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`, `PUT /api/admin/profile`, `PUT /api/admin/change-password` | Admin account |
| Admin Dashboard | `GET /api/admin/dashboard` | Live KPIs & charts |
| Admin Orders | `GET /api/admin/orders`, `PATCH /api/admin/orders/{id}/status` | Order management |
| Admin Menu | `GET/POST /api/admin/menu`, `PUT/DELETE /api/admin/menu/{id}`, `PATCH .../availability`, `PATCH .../special` | Full menu CRUD |
| Admin Students | `GET /api/admin/students` | Registered student directory |
| Admin Feedback | `GET /api/admin/feedback`, `PATCH /api/admin/feedback/{id}/reply` | Review & reply |

Protected endpoints require the `X-Auth-Token` header returned on login.
