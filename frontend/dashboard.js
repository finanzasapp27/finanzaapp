// ===================================
// VERIFICAR SESIÓN
// ===================================
async function verificarSesion() {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "index.html";
        return;
    }

    const res = await fetch("http://localhost:3000/api/auth/me", {
        method: "GET",
        headers: { "Authorization": "Bearer " + token }
    });

    if (!res.ok) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "index.html";
        return;
    }

    const data = await res.json();

    // ❌ SOLO BLOQUEA SI NO ESTA APROBADO Y NO ES ADMIN
    if (!data.user.aprobado && data.user.rol !== "admin") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "index.html";
        return;
    }
}

verificarSesion();


// ===================================
// CONFIG GENERALES
// ===================================
const API_URL = API_BASE_URL; // Viene de config.js

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

if (!token || !user) {
  window.location.href = "index.html";
}

// Mostrar botón admin (solo admin lo ve)
const linkAdmin = document.getElementById("linkAdmin");
if (user.rol === "admin") {
    linkAdmin.style.display = "inline-block";
} else {
    linkAdmin.style.display = "none";
}

// Logout
document.getElementById("btnLogout").addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "index.html";
});


// ===================================
// SISTEMA DE NOTIFICACIONES
// ===================================
function mostrarNotificacion(mensaje, tipo = 'info') {
  const contenedor = document.getElementById('notificaciones');

  const notificacion = document.createElement('div');
  notificacion.className = `notificacion ${tipo}`;

  const iconos = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
  };

  notificacion.innerHTML = `
    <span class="notificacion-icono">${iconos[tipo]}</span>
    <span class="notificacion-mensaje">${mensaje}</span>
  `;

  contenedor.appendChild(notificacion);

  // Auto-remover después de 3 segundos
  setTimeout(() => {
    notificacion.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
      if (notificacion.parentNode) {
        notificacion.parentNode.removeChild(notificacion);
      }
    }, 300);
  }, 3000);
}

// ===================================
// MODAL DE CONFIRMACIÓN
// ===================================
function mostrarConfirmacion(mensaje) {
  return new Promise((resolve) => {
    const modal = document.getElementById('modal-confirmacion');
    const mensajeElement = document.getElementById('modal-mensaje');
    const btnConfirmar = document.getElementById('modal-confirmar');
    const btnCancelar = document.getElementById('modal-cancelar');

    mensajeElement.textContent = mensaje;
    modal.style.display = 'flex';

    const handleConfirmar = () => {
      modal.style.display = 'none';
      cleanup();
      resolve(true);
    };

    const handleCancelar = () => {
      modal.style.display = 'none';
      cleanup();
      resolve(false);
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        handleCancelar();
      }
    };

    const cleanup = () => {
      btnConfirmar.removeEventListener('click', handleConfirmar);
      btnCancelar.removeEventListener('click', handleCancelar);
      document.removeEventListener('keydown', handleEscape);
    };

    btnConfirmar.addEventListener('click', handleConfirmar);
    btnCancelar.addEventListener('click', handleCancelar);
    document.addEventListener('keydown', handleEscape);
  });
}

// ===================================
// FORMATO DE MONEDA
// ===================================
function formatMoney(num, moneda = 'ARS') {
  if (moneda === "USD") {
    return Number(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  } else {
    return Number(num).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}

function getMonedaSimbolo(moneda = 'ARS') {
  return moneda === "USD" ? "US$" : "$";
}

// ===================================
// MOVIMIENTOS
// ===================================
const lista = document.getElementById("lista");
const totalIngresos = document.getElementById("totalIngresos");
const totalGastos = document.getElementById("totalGastos");
const saldoTotal = document.getElementById("saldoTotal");

// Variable para edición
let editandoId = null;

async function cargarMovimientos() {
  const res = await fetch(`${API_URL}/movimientos`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();
  console.log("📦 Datos recibidos del servidor:", data);
  console.log("📦 Movimientos:", data.movimientos);
  renderMovimientos(data.movimientos || []);
}

function renderMovimientos(movs) {
  lista.innerHTML = "";
  let ingresosARS = 0;
  let gastosARS = 0;
  let ingresosUSD = 0;
  let gastosUSD = 0;

  console.log("Renderizando movimientos:", movs);

  movs.forEach((m) => {
    const moneda = m.moneda || 'ARS';
    console.log(`Movimiento ID ${m.id}: ${m.descripcion}, Moneda: ${moneda}, Monto: ${m.monto}`);

    if (m.tipo === "ingreso") {
      if (moneda === 'USD') ingresosUSD += Number(m.monto);
      else ingresosARS += Number(m.monto);
    } else {
      if (moneda === 'USD') gastosUSD += Number(m.monto);
      else gastosARS += Number(m.monto);
    }

    const fechaISO = new Date(m.fecha).toISOString().split('T')[0];
    const tr = document.createElement("tr");
    tr.setAttribute('data-id', m.id);
    const simbolo = getMonedaSimbolo(moneda);
    tr.innerHTML = `
      <td class="td-descripcion">${m.descripcion}</td>
      <td class="td-monto">${simbolo}${formatMoney(m.monto, moneda)}</td>
      <td class="td-tipo"><span class="badge ${m.tipo}">${m.tipo}</span></td>
      <td class="td-fecha">${new Date(m.fecha).toLocaleDateString()}</td>
      <td class="td-acciones">
        <button class="btn-editar" data-id="${m.id}" data-descripcion="${m.descripcion}" data-monto="${m.monto}" data-tipo="${m.tipo}" data-fecha="${fechaISO}" data-moneda="${moneda}">Editar</button>
        <button class="btn-eliminar" data-id="${m.id}">X</button>
      </td>
    `;
    lista.appendChild(tr);
  });

  // Mostrar totales separados por moneda
  const saldoARS = ingresosARS - gastosARS;
  const saldoUSD = ingresosUSD - gastosUSD;

  let textoIngresos = `$${formatMoney(ingresosARS, 'ARS')}`;
  if (ingresosUSD > 0) textoIngresos += ` | US$${formatMoney(ingresosUSD, 'USD')}`;

  let textoGastos = `$${formatMoney(gastosARS, 'ARS')}`;
  if (gastosUSD > 0) textoGastos += ` | US$${formatMoney(gastosUSD, 'USD')}`;

  let textoSaldo = `$${formatMoney(saldoARS, 'ARS')}`;
  if (saldoUSD !== 0) textoSaldo += ` | US$${formatMoney(saldoUSD, 'USD')}`;

  totalIngresos.textContent = textoIngresos;
  totalGastos.textContent = textoGastos;
  saldoTotal.textContent = textoSaldo;
}

// Función para convertir una fila en modo edición
function convertirFilaAEdicion(tr, data) {
  const moneda = data.moneda || 'ARS';
  const simbolo = getMonedaSimbolo(moneda);

  tr.innerHTML = `
    <td class="td-descripcion"><input type="text" class="input-edit" value="${data.descripcion}" id="edit-descripcion-${data.id}"></td>
    <td class="td-monto td-monto-edit">
      <span class="simbolo-edit">${simbolo}</span>
      <input type="number" class="input-edit input-monto-edit" value="${data.monto}" id="edit-monto-${data.id}" step="0.01">
      <select class="input-edit input-moneda-edit" id="edit-moneda-${data.id}">
        <option value="ARS" ${moneda === 'ARS' ? 'selected' : ''}>ARS</option>
        <option value="USD" ${moneda === 'USD' ? 'selected' : ''}>USD</option>
      </select>
    </td>
    <td class="td-tipo">
      <select class="input-edit" id="edit-tipo-${data.id}">
        <option value="ingreso" ${data.tipo === 'ingreso' ? 'selected' : ''}>Ingreso</option>
        <option value="gasto" ${data.tipo === 'gasto' ? 'selected' : ''}>Gasto</option>
      </select>
    </td>
    <td class="td-fecha"><input type="date" class="input-edit" value="${data.fecha}" id="edit-fecha-${data.id}"></td>
    <td class="td-acciones">
      <button class="btn-guardar" data-id="${data.id}">Guardar</button>
      <button class="btn-cancelar" data-id="${data.id}">Cancelar</button>
    </td>
  `;
}

// Función para guardar cambios inline
async function guardarCambiosInline(id) {
  const descripcion = document.getElementById(`edit-descripcion-${id}`).value;
  const monto = document.getElementById(`edit-monto-${id}`).value;
  const tipo = document.getElementById(`edit-tipo-${id}`).value;
  const fecha = document.getElementById(`edit-fecha-${id}`).value;
  const moneda = document.getElementById(`edit-moneda-${id}`).value;

  if (!descripcion || !monto || !fecha) {
    mostrarNotificacion("Completa todos los campos", "warning");
    return;
  }

  try {
    console.log("Actualizando movimiento con ID:", id);
    console.log("Datos:", { descripcion, monto, tipo, fecha, moneda });

    const res = await fetch(`${API_URL}/movimientos/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ descripcion, monto, tipo, fecha, moneda }),
    });

    if (!res.ok) {
      const error = await res.json();
      console.error("Error del servidor:", error);
      mostrarNotificacion(error.message || "Error al guardar el movimiento", "error");
      return;
    }

    const resultado = await res.json();
    console.log("Movimiento guardado exitosamente:", resultado);

    await cargarMovimientos();
    mostrarNotificacion("Movimiento actualizado correctamente", "success");
  } catch (error) {
    console.error("Error en la petición:", error);
    mostrarNotificacion("Error de conexión con el servidor", "error");
  }
}

const btnAgregar = document.getElementById("agregar");

btnAgregar.addEventListener("click", async () => {
  const descripcion = document.getElementById("descripcion").value;
  const monto = document.getElementById("monto").value;
  const tipo = document.getElementById("tipo").value;
  const fecha = document.getElementById("fecha").value;
  const moneda = document.getElementById("monedaMovimiento").value;

  if (!descripcion || !monto || !fecha) {
    mostrarNotificacion("Completa todos los campos", "warning");
    return;
  }

  try {
    // Crear nuevo movimiento
    console.log("Creando nuevo movimiento");
    console.log("Datos:", { descripcion, monto, tipo, fecha, moneda });

    const res = await fetch(`${API_URL}/movimientos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ descripcion, monto, tipo, fecha, moneda }),
    });

    if (!res.ok) {
      const error = await res.json();
      console.error("Error del servidor:", error);
      mostrarNotificacion(error.message || "Error al guardar el movimiento", "error");
      return;
    }

    const resultado = await res.json();
    console.log("Movimiento guardado exitosamente:", resultado);

    // Limpiar formulario
    document.getElementById("descripcion").value = "";
    document.getElementById("monto").value = "";
    document.getElementById("fecha").value = "";
    document.getElementById("monedaMovimiento").value = "ARS";

    await cargarMovimientos();
    mostrarNotificacion("Movimiento agregado correctamente", "success");
  } catch (error) {
    console.error("Error en la petición:", error);
    mostrarNotificacion("Error de conexión con el servidor", "error");
  }
});

// Manejar clicks en la tabla (editar, guardar, cancelar y eliminar)
lista.addEventListener("click", async (e) => {
  const btn = e.target;

  // Botón eliminar
  if (btn.classList.contains("btn-eliminar")) {
    const id = btn.getAttribute("data-id");
    const confirmar = await mostrarConfirmacion("¿Estás seguro de que deseas eliminar este movimiento?");

    if (confirmar) {
      const res = await fetch(`${API_URL}/movimientos/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        mostrarNotificacion("Movimiento eliminado correctamente", "success");
        cargarMovimientos();
      } else {
        mostrarNotificacion("Error al eliminar el movimiento", "error");
      }
    }
  }

  // Botón editar - convertir fila a modo edición
  if (btn.classList.contains("btn-editar")) {
    const id = btn.getAttribute("data-id");
    const descripcion = btn.getAttribute("data-descripcion");
    const monto = btn.getAttribute("data-monto");
    const tipo = btn.getAttribute("data-tipo");
    const fecha = btn.getAttribute("data-fecha");
    const moneda = btn.getAttribute("data-moneda") || 'ARS';

    // Encontrar la fila (tr) padre
    const tr = btn.closest('tr');

    // Convertir la fila a modo edición
    convertirFilaAEdicion(tr, { id, descripcion, monto, tipo, fecha, moneda });
  }

  // Botón guardar (en modo edición inline)
  if (btn.classList.contains("btn-guardar")) {
    const id = btn.getAttribute("data-id");
    await guardarCambiosInline(id);
  }

  // Botón cancelar (en modo edición inline)
  if (btn.classList.contains("btn-cancelar")) {
    // Simplemente recargar los movimientos para volver al estado normal
    await cargarMovimientos();
  }
});

cargarMovimientos();
