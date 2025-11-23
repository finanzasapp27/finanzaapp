const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { createUser, findUserByEmail, findUserById } = require("../models/user");
const { authUser } = require("../middleware");
require("dotenv").config();

const router = express.Router();

/* ============================================================
   📌 REGISTRO (admin automático si coincide con ADMIN_EMAIL)
   ============================================================ */
router.post("/register", async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ message: "Faltan datos" });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ message: "Ese email ya está registrado" });
    }

    let rol = "user";
    let aprobado = false;

    // Si el email coincide con ADMIN_EMAIL → lo hacemos admin automáticamente
    if (email === process.env.ADMIN_EMAIL) {
      rol = "admin";
      aprobado = true;
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await createUser({
      nombre,
      email,
      passwordHash: hash,
      rol,
      aprobado
    });

    return res.json({
      message: aprobado
        ? "Admin creado correctamente"
        : "Usuario creado, pendiente de aprobación del admin",
      user,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error en el registro" });
  }
});

/* ============================================================
   📌 LOGIN
   ============================================================ */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await findUserByEmail(email);
    if (!user) return res.status(400).json({ message: "Credenciales inválidas" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: "Credenciales inválidas" });

    // Si no está aprobado → no puede entrar
    if (!user.aprobado) {
      return res.status(403).json({
        message: "Tu cuenta está pendiente de aprobación por el admin",
        aprobado: false,
      });
    }

    const payload = {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.json({
      message: "Login correcto",
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        aprobado: user.aprobado,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error en el login" });
  }
});

/* ============================================================
   📌 INFO DEL USUARIO LOGUEADO
   ============================================================ */
router.get("/me", authUser, async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: "Error al obtener usuario" });
  }
});

module.exports = router;
