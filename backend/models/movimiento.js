const { pool } = require("../db");

// Obtener movimientos por usuario
async function obtenerMovimientosPorUsuario(userId) {
  const query = `
    SELECT id, descripcion, monto, tipo, fecha, moneda
    FROM movimientos
    WHERE user_id = $1
    ORDER BY fecha DESC
  `;
  const result = await pool.query(query, [userId]);
  return result.rows;
}

// Crear movimiento
async function crearMovimiento({ userId, descripcion, monto, tipo, fecha, moneda = 'ARS' }) {
  const query = `
    INSERT INTO movimientos (user_id, descripcion, monto, tipo, fecha, moneda)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
  `;
  const values = [userId, descripcion, monto, tipo, fecha, moneda];

  const result = await pool.query(query, values);
  return result.rows[0];
}

// Obtener TODOS los movimientos (para admin)
async function obtenerTodosLosMovimientos() {
  const query = `
    SELECT m.id, m.descripcion, m.monto, m.tipo, m.fecha, m.moneda, u.nombre as usuario, u.email
    FROM movimientos m
    JOIN users u ON m.user_id = u.id
    ORDER BY m.fecha DESC
  `;
  const result = await pool.query(query);
  return result.rows;
}

// Actualizar movimiento
async function actualizarMovimiento(id, userId, { descripcion, monto, tipo, fecha, moneda = 'ARS' }) {
  const query = `
    UPDATE movimientos
    SET descripcion = $1, monto = $2, tipo = $3, fecha = $4, moneda = $5
    WHERE id = $6 AND user_id = $7
    RETURNING *
  `;
  const result = await pool.query(query, [descripcion, monto, tipo, fecha, moneda, id, userId]);
  return result.rows[0];
}

// Borrar movimiento
async function borrarMovimiento(id, userId) {
  const query = `
    DELETE FROM movimientos
    WHERE id = $1 AND user_id = $2
  `;
  await pool.query(query, [id, userId]);
}

module.exports = {
  obtenerMovimientosPorUsuario,
  obtenerTodosLosMovimientos,
  crearMovimiento,
  actualizarMovimiento,
  borrarMovimiento,
};
