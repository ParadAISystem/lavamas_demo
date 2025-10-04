/**
 * The White Box & LavaMas - Utilidades globales
 * Funcionalidades compartidas entre todas las páginas
 */

class App {
    constructor() {
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupAccessibility();
        this.setupQueryParams();
        this.setupReducedMotion();
    }

    /**
     * Configura otros elementos de navegación (el menú móvil está en components.js)
     */
    setupNavigation() {
        // La navegación móvil ahora se maneja en el componente de header
        // Aquí podemos agregar otras funcionalidades de navegación si es necesario
    }

    /**
     * Configura mejoras de accesibilidad
     */
    setupAccessibility() {
        // Agregar focus-visible a elementos interactivos
        const interactiveElements = document.querySelectorAll('button, a, input, select, textarea');
        interactiveElements.forEach(element => {
            if (!element.classList.contains('focus-visible')) {
                element.classList.add('focus-visible');
            }
        });

        // Verificar contraste de colores
        this.checkColorContrast();

        // Mejorar estructura semántica
        this.enhanceSemanticStructure();

        // Manejar navegación por teclado en elementos personalizados
        this.setupKeyboardNavigation();

        // Configurar anuncios para lectores de pantalla
        this.setupScreenReaderAnnouncements();

        // Configurar skip links para navegación rápida
        this.setupSkipLinks();
    }

    /**
     * Configura navegación por teclado para elementos personalizados
     */
    setupKeyboardNavigation() {
        // Navegación por tabs en elementos personalizados
        const tabElements = document.querySelectorAll('[role="tab"]');
        tabElements.forEach((tab, index) => {
            tab.addEventListener('keydown', (e) => {
                const tablist = tab.closest('[role="tablist"]');
                const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
                const currentIndex = tabs.indexOf(tab);

                let targetIndex;

                switch (e.key) {
                    case 'ArrowLeft':
                        e.preventDefault();
                        targetIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
                        break;
                    case 'ArrowRight':
                        e.preventDefault();
                        targetIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
                        break;
                    case 'Home':
                        e.preventDefault();
                        targetIndex = 0;
                        break;
                    case 'End':
                        e.preventDefault();
                        targetIndex = tabs.length - 1;
                        break;
                    default:
                        return;
                }

                tabs[targetIndex].focus();
                tabs[targetIndex].click();
            });
        });
    }

    /**
     * Configura anuncios para lectores de pantalla
     */
    setupScreenReaderAnnouncements() {
        // Crear elemento para anuncios dinámicos
        const announcer = document.createElement('div');
        announcer.setAttribute('aria-live', 'polite');
        announcer.setAttribute('aria-atomic', 'true');
        announcer.className = 'sr-only';
        announcer.id = 'announcer';
        document.body.appendChild(announcer);

        // Función global para hacer anuncios
        window.announce = (message, priority = 'polite') => {
            announcer.setAttribute('aria-live', priority);
            announcer.textContent = message;

            // Limpiar después de un tiempo
            setTimeout(() => {
                announcer.textContent = '';
            }, 1000);
        };
    }

    /**
     * Verifica el contraste de colores en elementos importantes
     */
    checkColorContrast() {
        // En un entorno de producción, esto podría usar una librería como TinyColor
        // Por ahora, solo verificamos elementos críticos manualmente
        const importantElements = document.querySelectorAll('h1, h2, h3, .btn-primary, .btn-secondary');
        
        importantElements.forEach(element => {
            const computedStyle = window.getComputedStyle(element);
            const backgroundColor = computedStyle.backgroundColor;
            const color = computedStyle.color;
            
            // Registro para depuración - en producción esto podría enviarse a un servicio de monitoreo
            console.log(`Elemento: ${element.tagName}, Color: ${color}, Background: ${backgroundColor}`);
        });
    }

    /**
     * Mejora la estructura semántica del documento
     */
    enhanceSemanticStructure() {
        // Asegurar que haya un solo H1 por página
        const h1Elements = document.querySelectorAll('h1');
        if (h1Elements.length > 1) {
            console.warn('Múltiples elementos H1 encontrados, se recomienda solo uno por página');
        }

        // Verificar estructura de headings
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        let lastLevel = 0;
        
        headings.forEach(heading => {
            const currentLevel = parseInt(heading.tagName.substring(1));
            
            if (currentLevel > lastLevel + 1) {
                console.warn(`Salto de nivel de heading detectado: de H${lastLevel} a H${currentLevel}`);
            }
            
            lastLevel = currentLevel;
        });

        // Asegurar que los landmarks tengan etiquetas aria-label cuando sea necesario
        const landmarks = document.querySelectorAll('header, footer, nav, main, aside, section');
        landmarks.forEach(landmark => {
            if (!landmark.getAttribute('aria-label') && !landmark.getAttribute('aria-labelledby')) {
                // Solo para elementos sin contenido semántico claro
                if (landmark.tagName === 'SECTION' && !landmark.id) {
                    landmark.setAttribute('aria-label', `Sección de contenido`);
                }
            }
        });
    }

    /**
     * Configura enlaces de salto para navegación rápida con teclado
     */
    setupSkipLinks() {
        // Verificar si ya existe un enlace de salto
        if (document.querySelector('.skip-link')) {
            return;
        }

        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-link';
        skipLink.textContent = 'Saltar al contenido principal';
        skipLink.setAttribute('aria-label', 'Saltar al contenido principal');
        
        // Estilos básicos para el enlace de salto
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 0;
            background: #1e40af;
            color: white;
            padding: 8px;
            text-decoration: none;
            z-index: 100;
            border-radius: 0 0 4px 0;
        `;
        
        // Mostrar al recibir foco
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '0';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });
        
        // Insertar al principio del body
        document.body.insertBefore(skipLink, document.body.firstChild);
        
        // Asegurar que el contenido principal tenga el id correspondiente
        const mainContent = document.querySelector('main') || document.querySelector('[role="main"]');
        if (mainContent && !mainContent.id) {
            mainContent.id = 'main-content';
        }
    }

    /**
     * Procesa parámetros de URL para pre-cargar datos
     */
    setupQueryParams() {
        const urlParams = new URLSearchParams(window.location.search);

        // Si estamos en la página de contacto, pre-cargar datos
        if (window.location.pathname.includes('contacto.html')) {
            this.preloadContactForm(urlParams);
        }

        // Si estamos en servicios, resaltar la marca activa
        if (window.location.pathname.includes('servicios.html')) {
            const brand = urlParams.get('marca');
            if (brand) {
                this.highlightServiceBrand(brand);
            }
        }
    }

    /**
     * Pre-carga datos en el formulario de contacto
     */
    preloadContactForm(params) {
        const marca = params.get('marca');
        const servicio = params.get('servicio');
        const sucursal = params.get('sucursal');

        if (marca) {
            const marcaSelect = document.getElementById('marca');
            if (marcaSelect) {
                marcaSelect.value = marca;
                // Trigger change event para actualizar otros campos dependientes
                marcaSelect.dispatchEvent(new Event('change'));
            }
        }

        if (servicio) {
            const servicioSelect = document.getElementById('servicio');
            if (servicioSelect) {
                servicioSelect.value = servicio;
            }
        }

        if (sucursal) {
            const sucursalSelect = document.getElementById('sucursal');
            if (sucursalSelect) {
                sucursalSelect.value = sucursal;
            }
        }

        // Anunciar al usuario que se han pre-cargado datos
        if (marca || servicio || sucursal) {
            setTimeout(() => {
                window.announce('Se han pre-cargado datos del formulario basados en tu navegación anterior.');
            }, 1000);
        }
    }

    /**
     * Resalta la marca activa en la página de servicios
     */
    highlightServiceBrand(brand) {
        const tabs = document.querySelectorAll('[role="tab"]');
        tabs.forEach(tab => {
            if (tab.dataset.brand === brand) {
                tab.click();
            }
        });
    }

    /**
     * Configura soporte para prefers-reduced-motion
     */
    setupReducedMotion() {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

        const handleReducedMotion = (e) => {
            if (e.matches) {
                // Desactivar animaciones no esenciales
                document.body.classList.add('reduce-motion');
                
                // Desactivar animaciones CSS
                this.disableCSSAnimations();
                
                // Anunciar el cambio a usuarios de lectores de pantalla
                if (window.announce) {
                    window.announce('Modo de movimiento reducido activado. Las animaciones han sido desactivadas.');
                }
            } else {
                document.body.classList.remove('reduce-motion');
                
                // Reactivar animaciones CSS
                this.enableCSSAnimations();
                
                // Anunciar el cambio a usuarios de lectores de pantalla
                if (window.announce) {
                    window.announce('Modo de movimiento reducido desactivado. Las animaciones han sido reactivadas.');
                }
            }
        };

        prefersReducedMotion.addEventListener('change', handleReducedMotion);
        handleReducedMotion(prefersReducedMotion);
    }

    /**
     * Desactiva animaciones CSS cuando se prefiere movimiento reducido
     */
    disableCSSAnimations() {
        // Crear estilo para desactivar animaciones
        const styleId = 'reduced-motion-styles';
        let styleElement = document.getElementById(styleId);
        
        if (!styleElement) {
            styleElement = document.createElement('style');
            styleElement.id = styleId;
            document.head.appendChild(styleElement);
        }
        
        styleElement.textContent = `
            .reduce-motion * {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
                scroll-behavior: auto !important;
            }
            
            .reduce-motion .service-card,
            .reduce-motion .location-card {
                transform: none !important;
            }
            
            .reduce-motion .spotlight {
                display: none !important;
            }
            
            .reduce-motion .switch-handle {
                transition: transform 0.3s ease !important;
            }
        `;
    }

    /**
     * Reactiva animaciones CSS cuando se desactiva el modo de movimiento reducido
     */
    enableCSSAnimations() {
        const styleElement = document.getElementById('reduced-motion-styles');
        if (styleElement) {
            styleElement.textContent = '';
        }
    }

    /**
     * Utilidades para almacenamiento local/session
     */
    storage = {
        // Guardar en sessionStorage con prefijo
        setSessionItem: (key, value) => {
            try {
                sessionStorage.setItem(`twb_${key}`, JSON.stringify(value));
                return true;
            } catch (e) {
                console.error('Error al guardar en sessionStorage:', e);
                return false;
            }
        },
        
        // Obtener de sessionStorage con prefijo
        getSessionItem: (key, defaultValue = null) => {
            try {
                const item = sessionStorage.getItem(`twb_${key}`);
                return item ? JSON.parse(item) : defaultValue;
            } catch (e) {
                console.error('Error al leer de sessionStorage:', e);
                return defaultValue;
            }
        },
        
        // Eliminar de sessionStorage con prefijo
        removeSessionItem: (key) => {
            try {
                sessionStorage.removeItem(`twb_${key}`);
                return true;
            } catch (e) {
                console.error('Error al eliminar de sessionStorage:', e);
                return false;
            }
        },
        
        // Guardar en localStorage con prefijo
        setLocalItem: (key, value) => {
            try {
                localStorage.setItem(`twb_${key}`, JSON.stringify(value));
                return true;
            } catch (e) {
                console.error('Error al guardar en localStorage:', e);
                return false;
            }
        },
        
        // Obtener de localStorage con prefijo
        getLocalItem: (key, defaultValue = null) => {
            try {
                const item = localStorage.getItem(`twb_${key}`);
                return item ? JSON.parse(item) : defaultValue;
            } catch (e) {
                console.error('Error al leer de localStorage:', e);
                return defaultValue;
            }
        },
        
        // Eliminar de localStorage con prefijo
        removeLocalItem: (key) => {
            try {
                localStorage.removeItem(`twb_${key}`);
                return true;
            } catch (e) {
                console.error('Error al eliminar de localStorage:', e);
                return false;
            }
        },
        
        // Métodos de compatibilidad (sin prefijo)
        set: (key, value) => {
            try {
                sessionStorage.setItem(key, JSON.stringify(value));
            } catch (e) {
                console.warn('SessionStorage no disponible:', e);
            }
        },

        get: (key) => {
            try {
                const item = sessionStorage.getItem(key);
                return item ? JSON.parse(item) : null;
            } catch (e) {
                console.warn('Error al obtener de sessionStorage:', e);
                return null;
            }
        },

        remove: (key) => {
            try {
                sessionStorage.removeItem(key);
            } catch (e) {
                console.warn('Error al remover de sessionStorage:', e);
            }
        }
    };

    /**
     * Utilidades para manejo de formularios
     * Ahora delega a FormManager para evitar duplicación
     */
    forms = {
        /**
         * Serializa un formulario a objeto
         */
        serialize: (form) => {
            if (window.formManager) {
                return window.formManager.serializeForm(form);
            }
            
            // Fallback si FormManager no está disponible
            const formData = new FormData(form);
            const data = {};

            for (let [key, value] of formData.entries()) {
                // Ignorar honeypot
                if (key === 'website') continue;

                data[key] = value;
            }

            return data;
        },

        /**
         * Valida un campo individual (delegado a FormManager)
         */
        validateField: (field) => {
            if (window.formManager && typeof window.formManager.validateField === 'function') {
                return window.formManager.validateField(field);
            }
            
            // Fallback básico si FormManager no está disponible
            const errors = [];
            const value = field.value.trim();

            if (field.hasAttribute('required') && !value) {
                errors.push('Este campo es requerido');
            }

            return errors.length === 0;
        },

        /**
         * Muestra errores de validación (delegado a FormManager)
         */
        showErrors: (field, errors) => {
            if (window.formManager && typeof window.formManager.showFieldError === 'function') {
                window.formManager.showFieldError(field, errors);
                return;
            }
            
            // Fallback básico si FormManager no está disponible
            const errorElement = document.getElementById(`${field.id}-error`);
            if (errorElement) {
                errorElement.textContent = errors.join(', ');
                field.setAttribute('aria-invalid', errors.length > 0 ? 'true' : 'false');
                field.classList.toggle('form-error', errors.length > 0);
            }
        },

        /**
         * Limpia errores de validación (delegado a FormManager)
         */
        clearErrors: (field) => {
            if (window.formManager && typeof window.formManager.clearFieldError === 'function') {
                window.formManager.clearFieldError(field);
                return;
            }
            
            // Fallback básico si FormManager no está disponible
            const errorElement = document.getElementById(`${field.id}-error`);
            if (errorElement) {
                errorElement.textContent = '';
                field.setAttribute('aria-invalid', 'false');
                field.classList.remove('form-error');
            }
        }
    };
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});

// Exponer utilidades globalmente para compatibilidad
window.storage = window.app ? window.app.storage : null;
window.forms = window.app ? window.app.forms : null;

// Exportar para uso en módulos
export default App;