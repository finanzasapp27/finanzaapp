const express = require("express");
const {
  getPendingUsers,
  approveUser,
  deleteUser,
} = require("../models/user");
const { obtenerTodosLosMovimientos } = require("../models/movimiento");
const { authAdmin } = require("../middleware");

const router = express.Router();

// Lista de usuarios pendientes
router.get("/pending", authAdmin, async (req, res) => {
  try {
    const users = await getPendingUsers();
    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al obtener usuarios pendientes" });
  }
});

// Aprobar usuario
router.post("/approve/:id", authAdmin, async (req, res) => {
  try {
    const user = await approveUser(req.params.id);
    res.json({ message: "Usuario aprobado", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al aprobar usuario" });
  }
});

// Rechazar usuario (eliminar)
router.post("/reject/:id", authAdmin, async (req, res) => {
  try {
    await deleteUser(req.params.id);
    res.json({ message: "Usuario eliminado" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al rechazar usuario" });
  }
});

// Obtener todos los movimientos de todos los usuarios
router.get("/movimientos", authAdmin, async (req, res) => {
  try {
    const movimientos = await obtenerTodosLosMovimientos();
    res.json({ movimientos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al obtener movimientos" });
  }
});

module.exports = router;
