# 🍱 Smart Meal Distribution API

Mock API untuk latihan **LKS SMK Jawa Barat 2026**  
Tema: *IT Software Solution for Business — Smart Meal Distribution System*

---

## 🚀 Cara Deploy ke Railway (Gratis)

1. **Push ke GitHub:**
   ```bash
   git init
   git add .
   git commit -m "first commit"
   git branch -M main
   git remote add origin https://github.com/USERNAME/smart-meal-api.git
   git push -u origin main
   ```

2. **Buka [railway.app](https://railway.app)** → Login dengan GitHub

3. **New Project → Deploy from GitHub Repo** → pilih repo ini

4. Railway otomatis detect Node.js dan langsung deploy!

5. Setelah deploy, Railway kasih URL seperti:  
   `https://smart-meal-api-production.up.railway.app`

---

## 🔐 Akun Latihan

| Username | Password | Supplier |
|----------|----------|----------|
| pemasok1 | pemasok123 | CV Pangan Sejahtera |
| pemasok2 | pemasok456 | UD Hasil Bumi |

---

## 📡 Dokumentasi Endpoint

### Base URL
```
http://localhost:3000
```
*(Ganti dengan URL Railway setelah deploy)*

---

### 1. Login Pemasok

**POST** `/auth/login`

**Request Body:**
```json
{
  "username": "pemasok1",
  "password": "pemasok123"
}
```

**Response Berhasil (200):**
```json
{
  "success": true,
  "message": "Login berhasil.",
  "data": {
    "token": "token-pemasok1",
    "supplierName": "CV Pangan Sejahtera",
    "username": "pemasok1"
  }
}
```

**Response Gagal (401):**
```json
{
  "success": false,
  "message": "Username atau password salah."
}
```

---

### 2. Daftar Pesanan

**GET** `/orders`

**Header:**
```
Authorization: Bearer token-pemasok1
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "orderId": 1,
      "supplierName": "CV Pangan Sejahtera",
      "orderDate": "2026-06-10",
      "status": "Pending"
    },
    {
      "orderId": 2,
      "supplierName": "CV Pangan Sejahtera",
      "orderDate": "2026-06-10",
      "status": "Pending"
    }
  ]
}
```

---

### 3. Detail Pesanan

**GET** `/orders/:id`

**Header:**
```
Authorization: Bearer token-pemasok1
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "orderId": 1,
    "supplierName": "CV Pangan Sejahtera",
    "orderDate": "2026-06-10",
    "status": "Pending",
    "notes": "Tolong kirim pagi",
    "items": [
      { "itemName": "Beras", "quantity": 100, "unit": "kg" },
      { "itemName": "Telur", "quantity": 500, "unit": "butir" }
    ]
  }
}
```

---

### 4. Update Status Pesanan

**PUT** `/orders/:id/status`

**Header:**
```
Authorization: Bearer token-pemasok1
Content-Type: application/json
```

**Request Body:**
```json
{
  "status": "Diproses"
}
```

> Status yang valid: `Diproses`, `Dikirim`  
> Alur status: **Pending → Diproses → Dikirim**

**Response Berhasil (200):**
```json
{
  "success": true,
  "message": "Status pesanan #1 berhasil diubah menjadi 'Diproses'.",
  "data": {
    "orderId": 1,
    "status": "Diproses"
  }
}
```

---

## ⚠️ Catatan Penting untuk Peserta LKS

Sesuai kisi-kisi, request API di Android **WAJIB** menggunakan:
- `HttpURLConnection`
- `URL`
- `InputStream` / `OutputStream`
- `JSONObject` / `JSONArray`

**DILARANG** menggunakan: Retrofit, Volley, OkHttp, Ktor, dll.

---

## 💻 Menjalankan Lokal

```bash
npm install
npm start
# API berjalan di http://localhost:3000
```
