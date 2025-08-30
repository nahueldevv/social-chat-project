// Utilidades generales
export const $ = (selector) => document.querySelector(selector);
export const $$ = (selector) => document.querySelectorAll(selector);

// Función debounce para optimizar búsquedas
export function debounce(func, wait) {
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

// Función para formatear fechas
export function formatTime(date) {
  const now = new Date();
  const messageDate = new Date(date);
  
  // Si es hoy, mostrar solo la hora
  if (messageDate.toDateString() === now.toDateString()) {
    return messageDate.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  // Si es ayer
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (messageDate.toDateString() === yesterday.toDateString()) {
    return 'Ayer';
  }
  
  // Si es esta semana
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  if (messageDate > weekAgo) {
    return messageDate.toLocaleDateString('es-ES', {
      weekday: 'short'
    });
  }
  
  // Si es más antiguo
  return messageDate.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit'
  });
}

// Función para generar avatar con iniciales
export function generateAvatar(username, size = 'md') {
  const sizes = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl'
  };
  
  const sizeClass = sizes[size] || sizes.md;
  const initial = username.charAt(0).toUpperCase();
  
  return `
    <div class="bg-gradient-to-br from-neon-blue to-neon-violet text-white rounded-full flex items-center justify-center font-semibold ${sizeClass} shadow-lg">
      ${initial}
    </div>
  `;
}

// Función para mostrar notificaciones
export function showNotification(message, type = 'info', duration = 3000) {
  // Crear elemento de notificación
  const notification = document.createElement('div');
  notification.className = `fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg transform transition-all duration-300 translate-x-full`;
  
  // Estilos según el tipo
  const styles = {
    info: 'bg-neon-blue text-white',
    success: 'bg-green-500 text-white',
    warning: 'bg-yellow-500 text-white',
    error: 'bg-red-500 text-white'
  };
  
  notification.className += ` ${styles[type] || styles.info}`;
  notification.innerHTML = `
    <div class="flex items-center space-x-3">
      <div class="flex-shrink-0">
        ${getNotificationIcon(type)}
      </div>
      <div class="flex-1">
        <p class="text-sm font-medium">${message}</p>
      </div>
      <button class="flex-shrink-0 ml-4 text-white/80 hover:text-white transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>
    </div>
  `;
  
  // Agregar al DOM
  document.body.appendChild(notification);
  
  // Animar entrada
  setTimeout(() => {
    notification.classList.remove('translate-x-full');
  }, 100);
  
  // Configurar cierre
  const closeBtn = notification.querySelector('button');
  closeBtn.addEventListener('click', () => removeNotification(notification));
  
  // Auto-remover después del tiempo especificado
  setTimeout(() => {
    removeNotification(notification);
  }, duration);
  
  return notification;
}

// Función para remover notificación
function removeNotification(notification) {
  notification.classList.add('translate-x-full');
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 300);
}

// Función para obtener icono de notificación
function getNotificationIcon(type) {
  const icons = {
    info: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
    success: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
    warning: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"></path></svg>',
    error: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>'
  };
  
  return icons[type] || icons.info;
}

// Función para validar entrada de usuario
export function validateInput(input, type = 'text') {
  const validators = {
    text: (value) => value.trim().length > 0 && value.trim().length <= 500,
    username: (value) => /^[a-zA-Z0-9_]{3,20}$/.test(value),
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  };
  
  const validator = validators[type] || validators.text;
  return validator(input);
}

// Función para capitalizar primera letra
export function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

// Función para truncar texto
export function truncate(text, maxLength = 50) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

// Función para generar ID único
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Función para detectar si está en móvil
export function isMobile() {
  return window.innerWidth <= 768;
}

// Función para hacer scroll suave
export function smoothScrollTo(element, duration = 300) {
  const targetPosition = element.offsetTop;
  const startPosition = window.pageYOffset;
  const distance = targetPosition - startPosition;
  let startTime = null;

  function animation(currentTime) {
    if (startTime === null) startTime = currentTime;
    const timeElapsed = currentTime - startTime;
    const run = ease(timeElapsed, startPosition, distance, duration);
    window.scrollTo(0, run);
    if (timeElapsed < duration) requestAnimationFrame(animation);
  }

  function ease(t, b, c, d) {
    t /= d / 2;
    if (t < 1) return c / 2 * t * t + b;
    t--;
    return -c / 2 * (t * (t - 2) - 1) + b;
  }

  requestAnimationFrame(animation);
}
