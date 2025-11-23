const { pool } = require("../db");

async function createUser({ nombre, email, passwordHash }) {
  const result = await pool.query(
    `INSERT INTO users (nombre, email, password)
     VALUES ($1, $2, $3)
     RETURNING id, nombre, email, rol, aprobado`,
    [nombre, email, passwordHash]
  );
  return result.rows[0];
}

async function findUserByEmail(email) {
  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  return result.rows[0];
}

async function findUserById(id) {
  const result = await pool.query(
    "SELECT id, nombre, email, rol, aprobado FROM users WHERE id = $1",
    [id]
  );
  return result.rows[0];
}

async function getPendingUsers() {
  const result = await pool.query(
    "SELECT id, nombre, email, aprobado FROM users WHERE aprobado = FALSE"
  );
  return result.rows;
}

async function approveUser(id) {
  const result = await pool.query(
    "UPDATE users SET aprobado = TRUE WHERE id = $1 RETURNING id, nombre, email, aprobado",
    [id]
  );
  return result.rows[0];
}

async function deleteUser(id) {
  await pool.query("DELETE FROM users WHERE id = $1", [id]);
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  getPendingUsers,
  approveUser,
  deleteUser,
};
