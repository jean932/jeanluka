const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

// Crear una nueva instancia del cliente
const client = new Client({
    authStrategy: new LocalAuth()  // Usamos LocalAuth para mantener la sesión entre reinicios
});

// Generar el código QR en la terminal para iniciar sesión en WhatsApp Web
client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
});

// Cuando el cliente esté listo, se puede enviar un mensaje automáticamente
client.on('ready', () => {
    console.log('El cliente está listo');
    
    // Reemplaza con el número de teléfono del destinatario (incluye el código de país, ejemplo: +51 para Perú)
    const numero = '51938497176@c.us'; // Asegúrate de usar el formato correcto
    const mensaje = '¡Hola! Este es un mensaje enviado desde mi servidor de WhatsApp.';

    // Llamar a la función para enviar el mensaje
    sendMessage(numero, mensaje);
});

// Evento para recibir mensajes
client.on('message', message => {
    console.log('Mensaje recibido:', message.body);
    
    // Aquí puedes agregar más lógica para procesar los mensajes si lo deseas
});

// Función para enviar un mensaje de WhatsApp
async function sendMessage(to, message) {
    try {
        const chat = await client.getChatById(to); // Obtener el chat por ID (número de teléfono)
        chat.sendMessage(message); // Enviar el mensaje
        console.log('Mensaje enviado:', message);
    } catch (error) {
        console.error('Error al enviar mensaje:', error);
    }
}

// Iniciar el cliente de WhatsApp
client.initialize();
