document.getElementById("btnRegister").addEventListener("click", register);

async function register() {
    const nombre = document.getElementById("regNombre").value;
    const email = document.getElementById("regEmail").value;
    const password = document.getElementById("regPassword").value;
    const msg = document.getElementById("regMsg");

    msg.textContent = "";

    if (!nombre || !email || !password) {
        msg.textContent = "Completá todos los campos";
        return;
    }

    try {
        const res = await fetch(`${API_BASE_URL}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre, email, password }),
        });

        const data = await res.json();

        if (!res.ok) {
            msg.textContent = data.message || "Error al registrarse";
            return;
        }

        msg.style.color = "#4ade80";
        msg.textContent = "Cuenta creada, espera aprobación del admin";

    } catch (err) {
        msg.textContent = "Error de conexión con el servidor";
    }
}
