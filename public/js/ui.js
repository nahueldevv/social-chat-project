import { $, $$, generateAvatar, formatTime, showNotification, isMobile } from './utils.js';

// Clase para manejar la UI del chat
export class ChatUI {
  constructor() {
    this.selectedUser = null;
    this.typingTimeout = null;
    this.init();
  }

  init() {
    this.setupThemeToggle();
    this.setupMobileMenu();
    this.setupEventListeners();
    this.setupResizeListener();
    this.initializeCurrentUser();
  }

  // Configurar toggle de tema
  setupThemeToggle() {
    const themeToggle = $('.theme-toggle');
    if (!themeToggle) return;

    // Verificar tema guardado
    const savedTheme = localStorage.getItem('theme') || 'light';
    this.setTheme(savedTheme);

    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
      this.setTheme(currentTheme);
    });
  }

  // Cambiar tema
  setTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      $('.theme-toggle')?.classList.add('active');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      $('.theme-toggle')?.classList.remove('active');
    }
  }

  // Configurar menú móvil
  setupMobileMenu() {
    const mobileToggle = $('.mobile-toggle');
    const sidebar = $('#sidebar');

    if (mobileToggle && sidebar) {
      mobileToggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log('Toggle móvil clickeado');
        sidebar.classList.toggle('show');
      });

      // Cerrar sidebar al hacer clic fuera
      document.addEventListener('click', (e) => {
        if (isMobile() && sidebar.classList.contains('show')) {
          if (!sidebar.contains(e.target) && !mobileToggle.contains(e.target)) {
            console.log('Cerrando sidebar por clic fuera');
            sidebar.classList.remove('show');
          }
        }
      });

      // Cerrar sidebar con Escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && sidebar.classList.contains('show')) {
          sidebar.classList.remove('show');
        }
      });

      // Botón de cerrar sidebar
      const closeBtn = $('.sidebar-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          console.log('Cerrando sidebar con botón de cerrar');
          sidebar.classList.remove('show');
        });
      }
    }
  }

  // Configurar listener para cambios de tamaño de ventana
  setupResizeListener() {
    window.addEventListener('resize', () => {
      const sidebar = $('#sidebar');
      if (sidebar && !isMobile() && sidebar.classList.contains('show')) {
        // En desktop, siempre mostrar la sidebar
        sidebar.classList.remove('show');
      }
    });
  }

  // Configurar event listeners
  setupEventListeners() {
    // Búsqueda de usuarios
    const searchInput = $('#search-input');
    if (searchInput) {
      searchInput.addEventListener('input', this.debounce(this.handleUserSearch.bind(this), 300));
    }

    // Envío de mensajes
    const messageForm = $('#message-form');
    if (messageForm) {
      messageForm.addEventListener('submit', this.handleSendMessage.bind(this));
    }

    // Input de mensaje
    const messageInput = $('#message-input');
    if (messageInput) {
      messageInput.addEventListener('input', this.handleTyping.bind(this));
    }

    // Delegación de eventos para clics en usuarios
    document.addEventListener('click', (e) => {
      const userItem = e.target.closest('.user-item');
      if (userItem) {
        const userId = userItem.dataset.userId;
        const username = userItem.dataset.username;
        this.selectUser(userId, username);
      }
    });
  }

  // Función debounce
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Búsqueda de usuarios
  async handleUserSearch(e) {
    const query = e.target.value.trim();

    if (!query) {
      await this.loadAllUsers();
      return;
    }

    try {
      const response = await fetch(`/api/user/search?q=${encodeURIComponent(query)}`);
      const data = await response.json();

      if (data.success) {
        this.displayUsers(data.users);
      }
    } catch (error) {
      console.error('Error buscando usuarios:', error);
      showNotification('Error al buscar usuarios', 'error');
    }
  }

  // Cargar todos los usuarios
  async loadAllUsers() {
    try {
      const response = await fetch('/api/user/all');
      const data = await response.json();

      if (data.success) {
        this.displayUsers(data.users);
      }
    } catch (error) {
      console.error('Error cargando usuarios:', error);
      showNotification('Error al cargar usuarios', 'error');
    }
  }

  // Mostrar usuarios en la lista
  displayUsers(users) {
    const userList = $('#user-list');
    if (!userList) return;

    if (users.length === 0) {
      userList.innerHTML = `
        <div class="empty-state text-center py-12">
          <div class="text-6xl mb-4">🔍</div>
          <h3 class="text-xl font-semibold text-dark-700 dark:text-dark-300 mb-2">No se encontraron usuarios</h3>
          <p class="text-dark-500 dark:text-dark-400">Intenta con otro término de búsqueda</p>
        </div>
      `;
      return;
    }

    userList.innerHTML = users
      .map((user) => `
        <div class="user-item chat-item-hover p-4 rounded-xl border border-transparent hover:border-neon-blue/20" 
             data-user-id="${user.id}" data-username="${user.username}">
          <div class="flex items-center space-x-3">
            ${generateAvatar(user.username, 'md')}
            <div class="flex-1 min-w-0">
              <h4 class="text-sm font-semibold text-dark-900 dark:text-white truncate">${user.username}</h4>
              <p class="text-xs text-dark-500 dark:text-dark-400">Usuario</p>
            </div>
            <div class="online-indicator"></div>
          </div>
        </div>
      `)
      .join('');
  }

  // Seleccionar usuario para chatear
  async selectUser(userId, username) {
    if (!userId || !username) {
      console.error('Parámetros inválidos para selectUser:', { userId, username });
      return;
    }

    this.selectedUser = { id: userId, username };
    console.log('Usuario seleccionado:', this.selectedUser);

    // Actualizar UI
    this.updateChatHeader(username);
    this.enableMessageInput();
    await this.loadConversation(userId);

    // Actualizar usuarios activos
    $$('.user-item').forEach((item) => item.classList.remove('ring-2', 'ring-neon-blue', 'ring-opacity-50'));
    $(`[data-user-id="${userId}"]`)?.classList.add('ring-2', 'ring-neon-blue', 'ring-opacity-50');

    // En móvil, ocultar sidebar
    if (isMobile()) {
      const sidebar = $('#sidebar');
      if (sidebar && sidebar.classList.contains('show')) {
        console.log('Cerrando sidebar en móvil después de seleccionar usuario');
        sidebar.classList.remove('show');
      }
    }
  }

  // Actualizar header del chat
  updateChatHeader(username) {
    const headerContent = $('#chat-header-content');
    if (!headerContent) return;

    headerContent.innerHTML = `
      <div class="flex items-center space-x-3">
        <h3 class="text-lg font-semibold text-dark-900 dark:text-white">${username}</h3>
        <div class="online-indicator"></div>
      </div>
    `;
  }

  // Habilitar input de mensaje
  enableMessageInput() {
    const messageInput = $('#message-input');
    const sendBtn = $('#send-btn');

    if (messageInput) messageInput.disabled = false;
    if (sendBtn) sendBtn.disabled = false;
    if (messageInput) messageInput.focus();
  }

  // Cargar conversación
  async loadConversation(userId) {
    try {
      console.log('Cargando conversación para usuario:', userId);
      const response = await fetch(`/api/chat/conversation/${userId}`);
      const data = await response.json();

      if (data.success) {
        this.displayMessages(data.messages);
      } else {
        console.error('Error en respuesta de API:', data);
        showNotification('Error al cargar conversación', 'error');
      }
    } catch (error) {
      console.error('Error cargando conversación:', error);
      showNotification('Error al cargar conversación', 'error');
    }
  }

  // Mostrar mensajes
  displayMessages(messages) {
    const container = $('#messages-container');
    if (!container) return;

    if (!Array.isArray(messages)) {
      console.error('messages no es un array:', messages);
      return;
    }

    if (messages.length === 0) {
      container.innerHTML = `
        <div class="empty-state text-center py-12">
          <div class="text-6xl mb-4">💬</div>
          <h3 class="text-xl font-semibold text-dark-700 dark:text-dark-300 mb-2">Sin mensajes</h3>
          <p class="text-dark-500 dark:text-dark-400">¡Sé el primero en enviar un mensaje!</p>
        </div>
      `;
      return;
    }

    console.log('Mostrando mensajes:', messages);
    container.innerHTML = messages
      .map((message) => this.createMessageHTML(message))
      .join('');
    this.scrollToBottom();
  }

  // Mostrar un mensaje individual
  displayMessage(message) {
    const container = $('#messages-container');
    if (!container) return;

    if (!this.selectedUser || !this.selectedUser.id) {
      console.error('selectedUser no está definido correctamente');
      return;
    }

    // Verificar que el mensaje pertenece a la conversación actual
    if (message.sender_id !== this.selectedUser.id && message.receiver_id !== this.selectedUser.id) {
      console.log('Mensaje no pertenece a la conversación actual:', message);
      return;
    }

    // Crear el HTML del mensaje
    const messageHTML = this.createMessageHTML(message);
    if (messageHTML) {
      // Agregar el mensaje al final del contenedor
      container.insertAdjacentHTML('beforeend', messageHTML);
      this.scrollToBottom();
    }
  }

  // Crear HTML de mensaje
  createMessageHTML(message) {
    if (!this.selectedUser || !this.selectedUser.id) {
      console.error('selectedUser no está definido correctamente');
      return '';
    }

    // Obtener el ID del usuario actual (el que está logueado)
    const currentUserId = this.getCurrentUserId();
    if (!currentUserId) {
      console.error('No se pudo obtener el ID del usuario actual');
      return '';
    }
    
    const isSent = message.sender_id === currentUserId;
    const time = formatTime(message.created_at);
    
    console.log('Creando mensaje:', {
      messageSenderId: message.sender_id,
      currentUserId: currentUserId,
      isSent: isSent,
      messageText: message.text
    });

    return `
      <div class="message mb-4 fade-in-up ${isSent ? 'text-right' : 'text-left'}">
        <div class="message-bubble ${isSent ? 'sent' : 'received'} inline-block">
          <p class="text-sm">${message.text}</p>
        </div>
        <div class="text-xs text-dark-400 dark:text-dark-500 mt-1 ${isSent ? 'text-right' : 'text-left'}">
          ${time}
        </div>
      </div>
    `;
  }

  // Enviar mensaje
  handleSendMessage(e) {
    e.preventDefault();

    if (!this.selectedUser) return;

    const input = $('#message-input');
    const text = input.value.trim();

    if (!text) return;

    // Emitir evento para que el chat principal lo maneje
    const event = new CustomEvent('chat:sendMessage', {
      detail: { to: this.selectedUser.id, text: text }
    });
    document.dispatchEvent(event);

    // Limpiar input
    input.value = '';

    // Detener indicador de escritura
    this.emitTyping(false);
  }

  // Manejar escritura
  handleTyping(e) {
    if (!this.selectedUser) return;

    // Emitir evento de escritura
    this.emitTyping(true);

    // Limpiar timeout anterior
    clearTimeout(this.typingTimeout);

    // Detener indicador después de 1 segundo sin escribir
    this.typingTimeout = setTimeout(() => {
      this.emitTyping(false);
    }, 1000);
  }

  // Emitir evento de escritura
  emitTyping(isTyping) {
    const event = new CustomEvent('chat:typing', {
      detail: { to: this.selectedUser.id, isTyping: isTyping }
    });
    document.dispatchEvent(event);
  }

  // Mostrar indicador de escritura
  showTypingIndicator(username, isTyping) {
    const container = $('#messages-container');
    if (!container) return;

    let indicator = container.querySelector('.typing-indicator');

    if (isTyping) {
      if (!indicator) {
        indicator = document.createElement('div');
        indicator.className = 'typing-indicator p-3';
        container.appendChild(indicator);
      }
      indicator.innerHTML = `
        <span class="text-sm text-dark-500 dark:text-dark-400 italic">${username} está escribiendo</span>
        <div class="flex space-x-1 ml-2">
          <div class="typing-dot"></div>
          <div class="typing-dot" style="animation-delay: 0.2s"></div>
          <div class="typing-dot" style="animation-delay: 0.4s"></div>
        </div>
      `;
    } else {
      if (indicator) {
        indicator.remove();
      }
    }
  }

  // Scroll al final
  scrollToBottom() {
    const container = $('#messages-container');
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }

  // Inicializar información del usuario actual
  initializeCurrentUser() {
    const currentUserId = this.getCurrentUserId();
    if (currentUserId) {
      localStorage.setItem('currentUserId', currentUserId);
      console.log('Usuario actual inicializado:', currentUserId);
    }
  }

  // Obtener ID del usuario actual
  getCurrentUserId() {
    // Intentar obtener el ID del usuario desde el DOM
    const body = document.body;
    if (body && body.dataset.currentUserId) {
      return body.dataset.currentUserId;
    }
    
    // Fallback: buscar en el localStorage si está guardado
    const savedUserId = localStorage.getItem('currentUserId');
    if (savedUserId) {
      return savedUserId;
    }
    
    // Si no se encuentra, mostrar error y usar un valor por defecto
    console.error('No se pudo obtener el ID del usuario actual');
    return null;
  }

  // Logout
  async logout() {
    try {
      await fetch('/api/user/logout', { method: 'POST' });
      window.location.href = '/';
    } catch (error) {
      console.error('Error en logout:', error);
      window.location.href = '/';
    }
  }
}
