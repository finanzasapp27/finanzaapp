const express = require("express");
const cors = require("cors");
const { initDB } = require("./db");

const authRoutes = require("./routes/auth");
const movRoutes = require("./routes/movimientos");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/movimientos", movRoutes);
app.use("/api/admin", adminRoutes);

initDB()
  .then(() => {
    console.log("BD inicializada");
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Servidor escuchando en:`);
      console.log(`  - Local: http://localhost:${PORT}`);
      console.log(`  - Red:   http://192.168.0.138:${PORT}`);
      console.log(`\nPara acceder desde tu celular usa: http://192.168.0.138:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Error al inicializar BD", err);
  });
