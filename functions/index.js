const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { Client, LocalAuth } = require("whatsapp-web.js");
const express = require("express");
const app = express();

admin.initializeApp(); // Inicializa Firebase Admin

// Inicializar el cliente de WhatsApp
const client = new Client({
  authStrategy: new LocalAuth() // Utiliza LocalAuth para mantener la sesión entre reinicios
});

client.on("ready", () => {
  console.log("El cliente de WhatsApp está listo");
});

client.on('auth_failure', (message) => {
  console.log('Error de autenticación: ', message);
});

client.on('disconnected', (reason) => {
  console.log('Cliente de WhatsApp desconectado: ', reason);
  client.initialize();  // Intentar reiniciar el cliente
});

// Función para enviar un mensaje de WhatsApp
/**
 * Función que envía un mensaje a un número de teléfono en WhatsApp.
 * @param {string} to - El número de teléfono del destinatario (con código de país).
 * @param {string} message - El mensaje a enviar.
 */
async function sendMessage(to, message) {
  try {
    const chat = await client.getChatById(to); // Obtener el chat por ID (número de teléfono)
    chat.sendMessage(message); // Enviar el mensaje
    console.log("Mensaje enviado:", message);
  } catch (error) {
    console.error("Error al enviar el mensaje:", error);
  }
}

// Middleware de Express para parsear el cuerpo de las solicitudes en formato JSON
app.use(express.json());

// API de Firebase Functions para recibir mensajes
app.post("/send-message", async (req, res) => {
  const { message, phoneNumber } = req.body;

  if (!message || !phoneNumber) {
    return res.status(400).send("Faltan datos");
  }

  try {
    await sendMessage(phoneNumber, message); // Llamar a la función para enviar el mensaje
    res.status(200).send("Mensaje enviado a WhatsApp");
  } catch (error) {
    res.status(500).send("Error al enviar el mensaje");
  }
});

// Exportar la API para Firebase Functions
exports.sendMessageToWhatsApp = functions.https.onRequest(app);

// Inicializar el cliente de WhatsApp
client.initialize();
