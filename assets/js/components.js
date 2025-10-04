// Módulo para cargar componentes reutilizables
class ComponentLoader {
    constructor() {
        this.components = {
            header: 'assets/components/header.html',
            footer: 'assets/components/footer.html',
            serviceCard: 'assets/components/service-card.html',
            locationCard: 'assets/components/location-card.html'
        };
        
        this.init();
    }

    async init() {
        // Cargar componentes principales cuando el DOM esté listo
        document.addEventListener('DOMContentLoaded', () => {
            this.loadHeader();
            this.loadFooter();
            this.setupMobileMenu();
        });
    }

    async loadComponent(componentName, containerId) {
        try {
            const response = await fetch(this.components[componentName]);
            if (!response.ok) {
                throw new Error(`Error al cargar el componente ${componentName}: ${response.status}`);
            }
            
            const html = await response.text();
            const container = document.getElementById(containerId);
            
            if (container) {
                container.innerHTML = html;
                return true;
            } else {
                console.error(`Contenedor con ID ${containerId} no encontrado`);
                return false;
            }
        } catch (error) {
            console.error(`Error cargando componente ${componentName}:`, error);
            return false;
        }
    }

    async loadHeader() {
        const success = await this.loadComponent('header', 'header-container');
        if (success) {
            // Inicializar funcionalidad del menú móvil después de cargar el header
            setTimeout(() => {
                this.setupMobileMenu();
            }, 100);
        }
    }

    async loadFooter() {
        await this.loadComponent('footer', 'footer-container');
    }

    setupMobileMenu() {
        const mobileMenuButton = document.querySelector('.mobile-menu-button');
        const mobileMenu = document.getElementById('mobile-menu');
        
        if (!mobileMenuButton || !mobileMenu) {
            return; // Los elementos no existen aún
        }

        // Establecer estado inicial
        mobileMenuButton.setAttribute('aria-expanded', 'false');
        
        mobileMenuButton.addEventListener('click', () => {
            const isExpanded = mobileMenuButton.getAttribute('aria-expanded') === 'true';
            
            // Alternar visibilidad del menú
            if (isExpanded) {
                mobileMenu.classList.add('hidden');
                mobileMenuButton.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
                
                // Devolver foco al botón
                mobileMenuButton.focus();
            } else {
                mobileMenu.classList.remove('hidden');
                mobileMenuButton.setAttribute('aria-expanded', 'true');
                document.body.style.overflow = 'hidden';
            }
            
            // Anunciar cambio para accesibilidad
            const message = !isExpanded ? 'Menú abierto' : 'Menú cerrado';
            this.announceToScreenReader(message);
        });

        // Cerrar menú con tecla Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileMenuButton.getAttribute('aria-expanded') === 'true') {
                mobileMenu.classList.add('hidden');
                mobileMenuButton.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
                mobileMenuButton.focus();
                this.announceToScreenReader('Menú cerrado');
            }
        });
    }

    announceToScreenReader(message) {
        // Usar la implementación global de app.js si está disponible
        if (window.announce) {
            window.announce(message);
            return;
        }
        
        // Fallback si la implementación global no está disponible
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.setAttribute('class', 'sr-only');
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        // Eliminar después de un tiempo
        setTimeout(() => {
            if (document.body.contains(announcement)) {
                document.body.removeChild(announcement);
            }
        }, 1000);
    }
}

// Inicializar y exportar el cargador de componentes
const componentLoader = new ComponentLoader();
export default componentLoader;