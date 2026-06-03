const express = require("express");
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// =====================
// DATA IN-MEMORY
// =====================

const users = [
  { username: "pemasok1", password: "pemasok123", supplierName: "CV Pangan Sejahtera", token: "token-pemasok1" },
  { username: "pemasok2", password: "pemasok456", supplierName: "UD Hasil Bumi", token: "token-pemasok2" },
];

let orders = [
  {
    orderId: 1,
    supplierName: "CV Pangan Sejahtera",
    orderDate: "2026-06-10",
    status: "Pending",
    notes: "Tolong kirim pagi",
    items: [
      { itemName: "Beras", quantity: 100, unit: "kg" },
      { itemName: "Telur", quantity: 500, unit: "butir" },
    ],
  },
  {
    orderId: 2,
    supplierName: "CV Pangan Sejahtera",
    orderDate: "2026-06-10",
    status: "Pending",
    notes: "",
    items: [
      { itemName: "Minyak Goreng", quantity: 20, unit: "liter" },
      { itemName: "Bumbu Dasar", quantity: 10, unit: "kg" },
    ],
  },
  {
    orderId: 3,
    supplierName: "UD Hasil Bumi",
    orderDate: "2026-06-10",
    status: "Pending",
    notes: "Sayuran segar",
    items: [
      { itemName: "Bayam", quantity: 30, unit: "kg" },
      { itemName: "Wortel", quantity: 25, unit: "kg" },
    ],
  },
  {
    orderId: 4,
    supplierName: "UD Hasil Bumi",
    orderDate: "2026-06-11",
    status: "Diproses",
    notes: "",
    items: [
      { itemName: "Daging Ayam", quantity: 50, unit: "kg" },
    ],
  },
];

// =====================
// MIDDLEWARE AUTH
// =====================

function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Token tidak ditemukan. Silakan login terlebih dahulu." });
  }
  const token = authHeader.split(" ")[1];
  const user = users.find((u) => u.token === token);
  if (!user) {
    return res.status(401).json({ success: false, message: "Token tidak valid." });
  }
  req.user = user;
  next();
}

// =====================
// ROOT
// =====================

app.get("/", (req, res) => {
  res.json({
    app: "Smart Meal Distribution API",
    version: "1.0.0",
    description: "Mock API untuk latihan LKS SMK Jabar 2026 — IT Software Solution for Business",
    endpoints: {
      "POST /auth/login": "Login pemasok",
      "GET /orders": "Daftar pesanan (butuh token)",
      "GET /orders/:id": "Detail pesanan (butuh token)",
      "PUT /orders/:id/status": "Update status pesanan (butuh token)",
    },
    akun_latihan: [
      { username: "pemasok1", password: "pemasok123", supplier: "CV Pangan Sejahtera" },
      { username: "pemasok2", password: "pemasok456", supplier: "UD Hasil Bumi" },
    ],
  });
});

// =====================
// POST /auth/login
// =====================

app.post("/auth/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Username dan password wajib diisi." });
  }

  const user = users.find((u) => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).json({ success: false, message: "Username atau password salah." });
  }

  return res.json({
    success: true,
    message: "Login berhasil.",
    data: {
      token: user.token,
      supplierName: user.supplierName,
      username: user.username,
    },
  });
});

// =====================
// GET /orders
// =====================

app.get("/orders", authMiddleware, (req, res) => {
  // Filter pesanan berdasarkan supplier yang login
  const myOrders = orders
    .filter((o) => o.supplierName === req.user.supplierName)
    .map((o) => ({
      orderId: o.orderId,
      supplierName: o.supplierName,
      orderDate: o.orderDate,
      status: o.status,
    }));

  if (myOrders.length === 0) {
    return res.json({ success: true, message: "Belum ada pesanan.", data: [] });
  }

  return res.json({ success: true, data: myOrders });
});

// =====================
// GET /orders/:id
// =====================

app.get("/orders/:id", authMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const order = orders.find((o) => o.orderId === id);

  if (!order) {
    return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan." });
  }

  if (order.supplierName !== req.user.supplierName) {
    return res.status(403).json({ success: false, message: "Anda tidak berhak mengakses pesanan ini." });
  }

  return res.json({ success: true, data: order });
});

// =====================
// PUT /orders/:id/status
// =====================

app.put("/orders/:id/status", authMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;

  const validStatuses = ["Diproses", "Dikirim"];

  if (!status) {
    return res.status(400).json({ success: false, message: "Field 'status' wajib diisi." });
  }

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status tidak valid. Status yang diizinkan: ${validStatuses.join(", ")}.`,
    });
  }

  const orderIndex = orders.findIndex((o) => o.orderId === id);

  if (orderIndex === -1) {
    return res.status(404).json({ success: false, message: "Pesanan tidak ditemukan." });
  }

  const order = orders[orderIndex];

  if (order.supplierName !== req.user.supplierName) {
    return res.status(403).json({ success: false, message: "Anda tidak berhak mengubah pesanan ini." });
  }

  // Validasi alur status
  const allowedTransitions = {
    Pending: ["Diproses"],
    Diproses: ["Dikirim"],
    Dikirim: [],
  };

  if (!allowedTransitions[order.status].includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status tidak bisa diubah dari '${order.status}' ke '${status}'.`,
    });
  }

  orders[orderIndex].status = status;

  return res.json({
    success: true,
    message: `Status pesanan #${id} berhasil diubah menjadi '${status}'.`,
    data: {
      orderId: orders[orderIndex].orderId,
      status: orders[orderIndex].status,
    },
  });
});

// =====================
// 404 HANDLER
// =====================

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Endpoint '${req.method} ${req.path}' tidak ditemukan.` });
});

// =====================
// START SERVER
// =====================

app.listen(PORT, () => {
  console.log(`Smart Meal API berjalan di port ${PORT}`);
});
