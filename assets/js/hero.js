/**
 * The White Box & LavaMas - Hero con animación de expansión compleja
 * Implementa animación de expansión al pasar el ratón sobre las mitades
 */

class HeroManager {
    constructor() {
        this.heroHalves = document.querySelectorAll('.hero-half');
        this.heroContents = document.querySelectorAll('.hero-content');
        this.logoContainers = document.querySelectorAll('.logo-container');
        
        this.currentExpanded = null;
        this.isAnimating = false;
        this.isMobile = window.innerWidth < 1024; // lg breakpoint
        
        this.init();
    }

    init() {
        if (!this.heroHalves.length || !this.heroContents.length) {
            console.warn('Hero elements not found, skipping initialization');
            return;
        }

        // Configurar propiedades iniciales para mejor rendimiento
        this.setupInitialProperties();
        
        // Configurar event listeners
        this.setupEventListeners();
        
        // Configurar soporte para prefers-reduced-motion
        this.setupReducedMotion();
    }

    /**
     * Configura propiedades iniciales para optimizar el rendimiento
     */
    setupInitialProperties() {
        // Configurar will-change para optimizar animaciones
        this.heroHalves.forEach(half => {
            half.style.willChange = 'transform';
        });
        
        this.heroContents.forEach(content => {
            content.style.willChange = 'transform, opacity';
        });
        
        this.logoContainers.forEach(container => {
            container.style.willChange = 'transform';
        });
    }

    /**
     * Configura los event listeners para las animaciones de expansión
     */
    setupEventListeners() {
        // Solo configurar animaciones complejas en escritorio
        if (!this.isMobile) {
            // Event listeners para cada mitad del hero
            this.heroHalves.forEach((half, index) => {
                // Mouse enter - iniciar expansión
                half.addEventListener('mouseenter', () => {
                    this.startExpansion(half, index);
                });

                // Mouse leave - contraer
                half.addEventListener('mouseleave', () => {
                    this.collapseExpansion();
                });

                // Focus para accesibilidad
                half.addEventListener('focus', () => {
                    this.startExpansion(half, index);
                });

                half.addEventListener('blur', () => {
                    this.collapseExpansion();
                });

                // Hacer las mitades enfocables para accesibilidad
                half.setAttribute('tabindex', '0');
                half.setAttribute('role', 'button');
                half.setAttribute('aria-label', `Explorar ${index === 0 ? 'The White Box' : 'LavaMas'}`);
            });

            // Evitar que la animación se propague al salir del área del hero
            document.addEventListener('mousemove', (e) => {
                if (this.currentExpanded && !this.isAnimating) {
                    const heroSection = document.querySelector('section[aria-label="Sección principal"]');
                    if (!heroSection.contains(e.target)) {
                        this.collapseExpansion();
                    }
                }
            });
        } else {
            // En móvil, solo configurar hover simple para los logos
            this.logoContainers.forEach(container => {
                container.addEventListener('mouseenter', () => {
                    if (!this.prefersReducedMotion) {
                        container.style.transform = 'scale(1.05)';
                    }
                });

                container.addEventListener('mouseleave', () => {
                    if (!this.prefersReducedMotion) {
                        container.style.transform = 'scale(1)';
                    }
                });
            });
        }

        // Detectar cambios de tamaño de ventana
        window.addEventListener('resize', () => {
            const wasMobile = this.isMobile;
            this.isMobile = window.innerWidth < 1024;
            
            // Si cambió el estado mobile/desktop, reconfigurar
            if (wasMobile !== this.isMobile) {
                this.collapseExpansion(true);
                this.setupEventListeners();
            }
        });
    }

    /**
     * Inicia la animación de expansión
     */
    startExpansion(half, index) {
        // No realizar animaciones complejas en móvil
        if (this.prefersReducedMotion || this.isAnimating || this.currentExpanded === half || this.isMobile) {
            return;
        }

        this.isAnimating = true;

        // Si ya hay una mitad expandida, contraerla primero
        if (this.currentExpanded) {
            this.collapseExpansion(true);
        }

        // Identificar la mitad y su opuesta
        const side = half.dataset.side;
        const oppositeHalf = side === 'left'
            ? this.heroHalves[1] // LavaMas
            : this.heroHalves[0]; // The White Box

        // Aplicar clases de expansión
        half.classList.remove('collapsed');
        oppositeHalf.classList.add('collapsed');

        if (side === 'left') {
            half.classList.add('expanding-right');
            oppositeHalf.classList.remove('expanding-left');
        } else {
            half.classList.add('expanding-left');
            oppositeHalf.classList.remove('expanding-right');
        }

        // Animar logos y contenido
        this.animateContent(half, oppositeHalf, true);

        this.currentExpanded = half;

        // Restablecer estado de animación
        setTimeout(() => {
            this.isAnimating = false;
        }, 600);
    }

    /**
     * Contrae la expansión
     */
    collapseExpansion(immediate = false) {
        if (!this.currentExpanded || this.isAnimating) {
            return;
        }

        if (!immediate) {
            this.isAnimating = true;
        }

        const expandedHalf = this.currentExpanded;
        const side = expandedHalf.dataset.side;
        const oppositeHalf = side === 'left'
            ? this.heroHalves[1]
            : this.heroHalves[0];

        // Quitar clases de expansión
        expandedHalf.classList.remove('expanding-left', 'expanding-right');
        oppositeHalf.classList.remove('collapsed');

        // Animar logos y contenido de vuelta al estado normal
        this.animateContent(expandedHalf, oppositeHalf, false);

        this.currentExpanded = null;

        if (!immediate) {
            setTimeout(() => {
                this.isAnimating = false;
            }, 600);
        }
    }

    /**
     * Anima el contenido (logos y texto) durante la expansión
     */
    animateContent(expandedHalf, collapsedHalf, isExpanding) {
        // No animar contenido complejo en móvil
        if (this.isMobile) {
            return;
        }

        const expandedContent = expandedHalf.querySelector('.hero-content');
        const collapsedContent = collapsedHalf.querySelector('.hero-content');
        const expandedLogo = expandedHalf.querySelector('.logo-container');
        const collapsedLogo = collapsedHalf.querySelector('.logo-container');

        if (isExpanding) {
            // Expandir contenido
            expandedContent.classList.add('hero-content--hovered');
            expandedLogo.classList.add('logo-container--hovered');
            
            // Reducir contenido opuesto
            collapsedContent.classList.add('hero-content--collapsed');
            collapsedLogo.classList.add('logo-container--collapsed');
        } else {
            // Restaurar contenido
            expandedContent.classList.remove('hero-content--hovered');
            expandedLogo.classList.remove('logo-container--hovered');
            
            collapsedContent.classList.remove('hero-content--collapsed');
            collapsedLogo.classList.remove('logo-container--collapsed');
        }
    }

    /**
     * Configura soporte para prefers-reduced-motion
     */
    setupReducedMotion() {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.prefersReducedMotion = mediaQuery.matches;

        // Configurar transiciones suaves para el modo reducido
        if (this.prefersReducedMotion) {
            this.heroHalves.forEach(half => {
                half.style.transition = 'transform 0.3s ease';
            });
            
            this.heroContents.forEach(content => {
                content.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
            });
        }

        mediaQuery.addEventListener('change', (e) => {
            this.prefersReducedMotion = e.matches;

            if (this.prefersReducedMotion) {
                // Configurar transiciones suaves
                this.heroHalves.forEach(half => {
                    half.style.transition = 'transform 0.3s ease';
                });
                
                this.heroContents.forEach(content => {
                    content.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
                });
                
                // Contraer cualquier expansión activa
                this.collapseExpansion(true);
            } else {
                // Restaurar comportamiento original
                this.heroHalves.forEach(half => {
                    half.style.transition = '';
                });
                
                this.heroContents.forEach(content => {
                    content.style.transition = '';
                });
            }
        });
    }

    /**
     * Métodos públicos para control externo
     */
    pauseAnimations() {
        this.collapseExpansion(true);
    }

    resumeAnimations() {
        // Las animaciones se reanudan automáticamente con la interacción del usuario
    }

    getState() {
        return {
            currentExpanded: this.currentExpanded ? this.currentExpanded.dataset.side : null,
            isAnimating: this.isAnimating,
            prefersReducedMotion: this.prefersReducedMotion
        };
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    // Solo inicializar en la página de inicio
    if (window.location.pathname === '/' || window.location.pathname.endsWith('index.html')) {
        window.heroManager = new HeroManager();
    }
});

// Exportar para uso en módulos
export default HeroManager;