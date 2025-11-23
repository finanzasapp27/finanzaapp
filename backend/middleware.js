const jwt = require("jsonwebtoken");
require("dotenv").config();

function authUser(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Token requerido" });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Token inválido" });
    req.user = user;
    next();
  });
}

function authAdmin(req, res, next) {
  authUser(req, res, () => {
    if (req.user.rol !== "admin") {
      return res.status(403).json({ message: "Solo admin" });
    }
    next();
  });
}

module.exports = { authUser, authAdmin };
