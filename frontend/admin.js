const API_URL = API_BASE_URL; // Viene de config.js
const tokenA = localStorage.getItem("token");
const adminUser = JSON.parse(localStorage.getItem("user") || "null");

if (!tokenA || !adminUser || adminUser.rol !== "admin") {
  window.location.href = "index.html";
}

document.getElementById("btnLogout").addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "index.html";
});

const tablaPendientes = document.getElementById("tablaPendientes");

async function cargarPendientes() {
  const res = await fetch(`${API_URL}/admin/pending`, {
    headers: { Authorization: `Bearer ${tokenA}` },
  });
  const data = await res.json();
  renderPendientes(data.users || []);
}

function renderPendientes(users) {
  tablaPendientes.innerHTML = "";
  if (users.length === 0) {
    tablaPendientes.innerHTML =
      `<tr><td colspan="4">No hay usuarios pendientes 🎉</td></tr>`;
    return;
  }

  users.forEach((u) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${u.nombre}</td>
      <td>${u.email}</td>
      <td><span class="chip">${u.aprobado ? "Aprobado" : "Pendiente"}</span></td>
      <td>
        <button data-action="approve" data-id="${u.id}">Aprobar</button>
        <button data-action="reject" data-id="${u.id}" style="margin-left:6px;background:#ef4444;">Rechazar</button>
      </td>
    `;
    tablaPendientes.appendChild(tr);
  });
}

tablaPendientes.addEventListener("click", async (e) => {
  const btn = e.target;
  const action = btn.getAttribute("data-action");
  const id = btn.getAttribute("data-id");
  if (!action || !id) return;

  const url =
    action === "approve"
      ? `${API_URL}/admin/approve/${id}`
      : `${API_URL}/admin/reject/${id}`;

  await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${tokenA}` },
  });

  cargarPendientes();
});

cargarPendientes();

// ===================================
// MOVIMIENTOS DE TODOS LOS USUARIOS
// ===================================
const tablaMovimientos = document.getElementById("tablaMovimientos");

function formatMoney(num) {
  return Number(num).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

async function cargarMovimientos() {
  const res = await fetch(`${API_URL}/admin/movimientos`, {
    headers: { Authorization: `Bearer ${tokenA}` },
  });
  const data = await res.json();
  renderMovimientos(data.movimientos || []);
}

function renderMovimientos(movs) {
  tablaMovimientos.innerHTML = "";
  if (movs.length === 0) {
    tablaMovimientos.innerHTML =
      `<tr><td colspan="5">No hay movimientos registrados</td></tr>`;
    return;
  }

  movs.forEach((m) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${m.usuario} <small style="color:#888;">(${m.email})</small></td>
      <td>${m.descripcion}</td>
      <td>$${formatMoney(m.monto)}</td>
      <td><span class="badge ${m.tipo}">${m.tipo}</span></td>
      <td>${new Date(m.fecha).toLocaleDateString()}</td>
    `;
    tablaMovimientos.appendChild(tr);
  });
}

cargarMovimientos();
