# Mindpulse Backend API

Backend API untuk platform **Mindpulse**, sebuah aplikasi journaling berbasis AI yang membantu pengguna memantau kondisi emosional, mendeteksi risiko burnout, dan mendapatkan insight personal berdasarkan jurnal harian.

Backend ini bertanggung jawab untuk:

* Authentication & Authorization
* Journal Management
* Burnout Analysis Management
* Integrasi dengan AI Microservice
* Penyimpanan data ke PostgreSQL

---

# Features

## Authentication

* User Registration
* User Login
* JWT Authentication
* Protected Routes

## Journal Management

* Create Daily Journal
* Get All Journals
* Get Journal Detail
* Update Journal
* Delete Journal
* One Journal Per Day Validation

## AI Integration

Backend terhubung dengan AI Microservice untuk:

* pulse Classification
* Journal Translation
* Weekly Burnout Analysis
* AI-generated Feedback

## Burnout Analysis

* Menyimpan hasil analisis burnout
* Menampilkan analisis burnout terbaru pengguna
* Integrasi otomatis setelah pengguna memiliki minimal 7 jurnal

---

# Project Structure

```bash
src/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── authController.js
│   ├── journalController.js
│   └── burnoutController.js
│
├── middlewares/
│   ├── authMiddleware.js
│   ├── errorHandler.js
│   ├── notFound.js
│   └── validateRequest.js
│
├── routes/
│   ├── authRoutes.js
│   ├── journalRoutes.js
│   └── burnoutRoutes.js
│
├── services/
│   └── aiService.js
│
├── validators/
│   └── journalValidator.js
│
├── data/
│   └── journals.js
│
└── server.js
```

---

# Tech Stack

### Backend

* Node.js
* Express.js

### Database

* PostgreSQL
* pg

### Authentication

* JWT (JSON Web Token)
* bcrypt

### AI Communication

* Axios
* FastAPI Microservice

### Utilities

* dotenv
* cors

---

# Installation

## Clone Repository

```bash
git clone https://github.com/ibram21/mind-pulse-backend-capstone-project-dicoding.git

cd mind-pulse-backend-capstone-project-dicoding
```

## Install Dependencies

```bash
npm install
```

---

# Environment Variables

Buat file `.env`

```env
PORT=5000

# PostgreSQL
USER=your_postgres_username
PASSWORD=your_postgrespassword
HOST=your_postgres_localhost
DB_PORT=your_postgres_port
DATABASE_NAME=db_name

# JWT
JWT_SECRET=your_secret_key

# AI Microservice
AI_BASE_URL=http://localhost:8000
```

---

# Running Project

Development Mode

```bash
npm run dev
```

atau

```bash
nodemon src/server.js
```

Production Mode

```bash
node src/server.js
```

Server akan berjalan di:

```text
http://localhost:5000
```

---

# Authentication

Backend menggunakan JWT Authentication.

Setelah login berhasil, simpan token dan kirimkan pada setiap request protected route.

Header:

```http
Authorization: Bearer YOUR_TOKEN
```

---

# API Documentation

---

# Authentication

## Register

### Endpoint

```http
POST /api/auth/register
```

### Request

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Response

```json
{
  "status": "success",
  "message": "Register Berhasil",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

---

## Login

### Endpoint

```http
POST /api/auth/login
```

### Request

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Response

```json
{
  "status": "success",
  "message": "Login berhasil",
  "token": "jwt_token",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

---

# Journal API

## Get All Journals

### Endpoint

```http
GET /api/journals
```

### Authorization

```http
Bearer Token Required
```

---

## Get Journal Detail

### Endpoint

```http
GET /api/journals/:id
```

### Authorization

```http
Bearer Token Required
```

---

## Create Journal

### Endpoint

```http
POST /api/journals
```

### Authorization

```http
Bearer Token Required
```

### Request

```json
{
  "content": "Hari ini saya merasa sangat lelah dengan pekerjaan."
}
```

### Process

Saat jurnal dibuat:

1. Validasi satu jurnal per hari
2. Kirim jurnal ke AI Service
3. AI melakukan translasi
4. AI melakukan pulse classification
5. Simpan hasil ke database
6. Ambil 7 jurnal terakhir
7. Jika tersedia 7 jurnal:

   * Jalankan burnout analysis
   * Simpan hasil burnout analysis

### Response

```json
{
  "status": "success",
  "message": "Jurnal berhasil dibuat",
  "data": {
    "id": 1,
    "content": "Hari ini saya merasa sangat lelah",
    "translated_text": "Today I feel very tired",
    "label": "negative"
  },
  "burnout_analysis": null
}
```

---

## Update Journal

### Endpoint

```http
PUT /api/journals/:id
```

### Authorization

```http
Bearer Token Required
```

---

## Delete Journal

### Endpoint

```http
DELETE /api/journals/:id
```

### Authorization

```http
Bearer Token Required
```

---

# Burnout Analysis API

## Get Latest Burnout Analysis

### Endpoint

```http
GET /api/burnout/latest
```

### Authorization

```http
Bearer Token Required
```

### Response

```json
{
  "status": "success",
  "message": "Berhasil mengambil burnout analysis terbaru",
  "data": {
    "id": 12,
    "user_id": 1,
    "emotional_state": "Burnout Risk",
    "ai_message": "You have been showing signs of emotional exhaustion...",
    "created_at": "2025-05-28T10:00:00Z"
  }
}
```

---

# AI Service Integration

Backend berkomunikasi dengan AI Microservice menggunakan Axios.

### Classification Endpoint

```http
POST {AI_BASE_URL}/classify
```

Request:

```json
{
  "content": "Hari ini saya merasa sangat lelah"
}
```

---

### Burnout Analysis Endpoint

```http
POST {AI_BASE_URL}/analyze-weekly-journal
```

Request:

```json
{
  "user_id": 1,
  "journals": [
    {
      "translated_text": "I feel tired",
      "label": "negative"
    }
  ]
}
```

---

# Database Tables

## users

| Column     | Type      |
| ---------- | --------- |
| id         | SERIAL    |
| name       | VARCHAR   |
| email      | VARCHAR   |
| password   | VARCHAR   |
| created_at | TIMESTAMP |

---

## journals

| Column          | Type      |
| --------------- | --------- |
| id              | SERIAL    |
| user_id         | INTEGER   |
| content         | TEXT      |
| translated_text | TEXT      |
| label           | VARCHAR   |
| created_at      | TIMESTAMP |

---

## burnout_analysis

| Column          | Type      |
| --------------- | --------- |
| id              | SERIAL    |
| user_id         | INTEGER   |
| emotional_state | VARCHAR   |
| ai_message      | TEXT      |
| created_at      | TIMESTAMP |

---

# Security

* Password hashing menggunakan bcrypt
* JWT Authentication
* Protected API Routes
* Input Validation
* Database Parameterized Query

---