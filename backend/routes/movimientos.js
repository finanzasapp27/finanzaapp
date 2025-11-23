const express = require("express");
const {
  crearMovimiento,
  obtenerMovimientosPorUsuario,
  actualizarMovimiento,
  borrarMovimiento,
} = require("../models/movimiento");
const { authUser } = require("../middleware");

const router = express.Router();

// Obtener todos los movimientos del usuario logueado
router.get("/", authUser, async (req, res) => {
  try {
    const movimientos = await obtenerMovimientosPorUsuario(req.user.id);
    res.json({ movimientos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al obtener movimientos" });
  }
});

// Crear nuevo movimiento
router.post("/", authUser, async (req, res) => {
  try {
    const { descripcion, monto, tipo, fecha, moneda } = req.body;

    console.log("📥 Creando movimiento - Datos recibidos:", { descripcion, monto, tipo, fecha, moneda });

    if (!descripcion || !monto || !tipo || !fecha) {
      return res.status(400).json({ message: "Faltan datos" });
    }

    const mov = await crearMovimiento({
      userId: req.user.id,
      descripcion,
      monto,
      tipo,
      fecha,
      moneda: moneda || 'ARS',
    });

    console.log("✅ Movimiento creado:", mov);

    res.json({ movimiento: mov });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al crear movimiento" });
  }
});

// Actualizar movimiento
router.put("/:id", authUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { descripcion, monto, tipo, fecha, moneda } = req.body;

    if (!descripcion || !monto || !tipo || !fecha) {
      return res.status(400).json({ message: "Faltan datos" });
    }

    const mov = await actualizarMovimiento(id, req.user.id, {
      descripcion,
      monto,
      tipo,
      fecha,
      moneda: moneda || 'ARS'
    });

    if (!mov) {
      return res.status(404).json({ message: "Movimiento no encontrado" });
    }

    res.json({ movimiento: mov });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al actualizar movimiento" });
  }
});

// Eliminar movimiento
router.delete("/:id", authUser, async (req, res) => {
  try {
    const { id } = req.params;
    await borrarMovimiento(id, req.user.id);
    res.json({ message: "Movimiento eliminado" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al eliminar movimiento" });
  }
});

module.exports = router;
