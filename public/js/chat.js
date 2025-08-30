import { ChatUI } from './ui.js';
import { showNotification } from './utils.js';

// Clase principal del chat
export class Chat {
  constructor() {
    this.socket = null;
    this.ui = null;
    this.init();
  }

  init() {
    this.ui = new ChatUI();
    this.initializeSocket();
    this.setupEventListeners();
    this.ui.loadAllUsers();
  }

  // Inicializar Socket.IO
  initializeSocket() {
    this.socket = io();

    this.socket.on('connect', () => {
      console.log('🔌 Conectado al servidor');
      showNotification('Conectado al servidor', 'success');
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Desconectado del servidor');
      showNotification('Desconectado del servidor', 'warning');
    });

    this.socket.on('chat:newMessage', (message) => {
      console.log('Nuevo mensaje recibido:', message);
      this.ui.displayMessage(message);
    });

    this.socket.on('chat:messageSent', (message) => {
      console.log('Mensaje enviado confirmado:', message);
      this.ui.displayMessage(message);
    });

    this.socket.on('chat:error', (error) => {
      console.error('Error del chat:', error);
      showNotification(error.message || 'Error en el chat', 'error');
    });

    this.socket.on('user:typing', (data) => {
      console.log('Usuario escribiendo:', data);
      this.ui.showTypingIndicator(data.username, data.isTyping);
    });

    this.socket.on('user:online', (data) => {
      console.log('Usuario online:', data);
      this.updateUserStatus(data.userId, true);
    });

    this.socket.on('user:offline', (data) => {
      console.log('Usuario offline:', data);
      this.updateUserStatus(data.userId, false);
    });
  }

  // Configurar event listeners
  setupEventListeners() {
    // Escuchar eventos de envío de mensajes desde la UI
    document.addEventListener('chat:sendMessage', (e) => {
      this.sendMessage(e.detail.to, e.detail.text);
    });

    // Escuchar eventos de escritura desde la UI
    document.addEventListener('chat:typing', (e) => {
      this.emitTyping(e.detail.to, e.detail.isTyping);
    });

    // Configurar logout
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        this.ui.logout();
      });
    }
  }

  // Enviar mensaje
  sendMessage(to, text) {
    if (!this.socket || !to || !text) {
      console.error('No se puede enviar mensaje:', { socket: !!this.socket, to, text });
      return;
    }

    console.log('Enviando mensaje:', { to, text });

    // Emitir evento de envío
    this.socket.emit('chat:sendMessage', {
      to: to,
      text: text
    });

    // Mostrar notificación de envío
    showNotification('Mensaje enviado', 'success');
  }

  // Emitir evento de escritura
  emitTyping(to, isTyping) {
    if (!this.socket || !to) return;

    this.socket.emit('chat:typing', {
      to: to,
      isTyping: isTyping
    });
  }

  // Actualizar estado del usuario
  updateUserStatus(userId, isOnline) {
    const userItem = document.querySelector(`[data-user-id="${userId}"]`);
    if (!userItem) return;

    const indicator = userItem.querySelector('.online-indicator');
    if (indicator) {
      if (isOnline) {
        indicator.classList.remove('bg-gray-400');
        indicator.classList.add('bg-green-400');
      } else {
        indicator.classList.remove('bg-green-400');
        indicator.classList.add('bg-gray-400');
      }
    }
  }

  // Obtener estado de conexión
  isConnected() {
    return this.socket && this.socket.connected;
  }

  // Reconectar
  reconnect() {
    if (this.socket) {
      this.socket.connect();
    }
  }

  // Desconectar
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
    }
  }
}

// Inicializar chat cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  window.chat = new Chat();
});
