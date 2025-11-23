// Configuración de la API
// Detecta automáticamente el entorno
let API_BASE_URL;

// Si estamos en producción (Render u otro hosting)
if (window.location.hostname.includes('onrender.com') ||
    window.location.hostname.includes('vercel.app') ||
    (!window.location.hostname.includes('localhost') &&
     !window.location.hostname.includes('127.0.0.1') &&
     !window.location.hostname.includes('192.168'))) {
  // Producción: usar la URL del backend en Render
  API_BASE_URL = "https://finanzaapp-backend.onrender.com/api";
} else if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
  // Desarrollo local
  API_BASE_URL = "http://localhost:3000/api";
} else {
  // Red local (WiFi)
  API_BASE_URL = "http://192.168.0.138:3000/api";
}

console.log("🌐 API URL:", API_BASE_URL);
