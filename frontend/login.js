document.getElementById("btnLogin").addEventListener("click", login);

async function login() {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const msg = document.getElementById("loginMsg");

    msg.textContent = "";

    if (!email || !password) {
        msg.textContent = "Completá todos los campos";
        return;
    }

    try {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        const data = await res.json();

        if (!res.ok) {
            msg.textContent = data.message || "Error al iniciar sesión";
            return;
        }

        // 👉 Si el admin lo rechazó
        if (data.user.aprobado === false) {
            msg.textContent = "Tu cuenta fue rechazada por el administrador.";
            return;
        }

        // 👉 Guardamos login
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        // 👉 SIEMPRE al dashboard (admin también)
        window.location.href = "dashboard.html";

    } catch (err) {
        msg.textContent = "Error de conexión con el servidor";
    }
}
