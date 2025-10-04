/**
 * The White Box & LavaMas - CTA de Scroll Animado
 * Implementa scroll suave hacia la sección "Razones de valor"
 * con accesibilidad y respeto a prefers-reduced-motion
 */

class ScrollCTA {
    constructor() {
        this.scrollCTA = null;
        this.targetSection = null;
        this.prefersReducedMotion = false;
        
        this.init();
    }

    init() {
        // Solo inicializar en la página de inicio
        if (!this.isHomePage()) {
            return;
        }

        this.scrollCTA = document.querySelector('.scroll-cta');
        this.targetSection = document.getElementById('razones-valor');

        if (!this.scrollCTA || !this.targetSection) {
            console.warn('Scroll CTA elements not found, skipping initialization');
            return;
        }

        // Detectar preferencia de movimiento reducido
        this.setupReducedMotion();
        
        // Configurar event listeners
        this.setupEventListeners();
        
        // Optimizar rendimiento
        this.optimizePerformance();
    }

    /**
     * Verifica si estamos en la página de inicio
     */
    isHomePage() {
        return window.location.pathname === '/' || 
               window.location.pathname.endsWith('index.html');
    }

    /**
     * Configura la detección de prefers-reduced-motion
     */
    setupReducedMotion() {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.prefersReducedMotion = mediaQuery.matches;

        mediaQuery.addEventListener('change', (e) => {
            this.prefersReducedMotion = e.matches;
        });
    }

    /**
     * Configura los event listeners para interacción
     */
    setupEventListeners() {
        // Click con el ratón
        this.scrollCTA.addEventListener('click', (e) => {
            e.preventDefault();
            this.scrollToSection();
        });

        // Navegación por teclado (Enter y Space)
        this.scrollCTA.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.scrollToSection();
            }
        });

        // Mejorar accesibilidad al recibir foco
        this.scrollCTA.addEventListener('focus', () => {
            this.scrollCTA.setAttribute('aria-expanded', 'false');
        });

        // Efecto hover sutil para mejor UX
        this.scrollCTA.addEventListener('mouseenter', () => {
            if (!this.prefersReducedMotion) {
                this.addHoverEffect();
            }
        });

        this.scrollCTA.addEventListener('mouseleave', () => {
            if (!this.prefersReducedMotion) {
                this.removeHoverEffect();
            }
        });
    }

    /**
     * Optimiza el rendimiento del CTA
     */
    optimizePerformance() {
        // Configurar will-change para aceleración GPU
        if (!this.prefersReducedMotion) {
            this.scrollCTA.style.willChange = 'transform';
            
            const arrowDot = this.scrollCTA.querySelector('.scroll-arrow-dot');
            if (arrowDot) {
                arrowDot.style.willChange = 'transform';
            }
        }

        // Lazy initialization de animaciones
        this.scheduleAnimationStart();
    }

    /**
     * Inicia las animaciones después de que la página esté completamente cargada
     */
    scheduleAnimationStart() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.startAnimations();
            });
        } else {
            this.startAnimations();
        }
    }

    /**
     * Inicia las animaciones del CTA
     */
    startAnimations() {
        // Pequeña demora para que el usuario perciba la animación
        setTimeout(() => {
            this.scrollCTA.classList.add('animate-fade-in');
        }, 1000);
    }

    /**
     * Realiza el scroll suave hacia la sección objetivo
     */
    scrollToSection() {
        const targetPosition = this.getTargetPosition();
        
        if (this.prefersReducedMotion) {
            // Scroll instantáneo para usuarios que prefieren reducción de movimiento
            window.scrollTo(0, targetPosition);
        } else {
            // Scroll suave animado
            this.smoothScrollTo(targetPosition);
        }

        // Actualizar estado de accesibilidad
        this.scrollCTA.setAttribute('aria-expanded', 'true');
        
        // Dar foco a la sección objetivo para accesibilidad
        this.focusTargetSection();
    }

    /**
     * Calcula la posición objetivo del scroll
     */
    getTargetPosition() {
        const headerHeight = document.querySelector('header')?.offsetHeight || 0;
        const targetRect = this.targetSection.getBoundingClientRect();
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        return targetRect.top + scrollTop - headerHeight - 20; // 20px de espacio adicional
    }

    /**
     * Implementa scroll suave personalizado
     */
    smoothScrollTo(targetPosition) {
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        const duration = Math.min(800, Math.abs(distance) * 0.5); // Duración adaptativa
        
        let start = null;
        
        const animation = (currentTime) => {
            if (start === null) start = currentTime;
            
            const timeElapsed = currentTime - start;
            const progress = Math.min(timeElapsed / duration, 1);
            
            // Easing function para movimiento natural
            const ease = this.easeInOutCubic(progress);
            
            window.scrollTo(0, startPosition + (distance * ease));
            
            if (timeElapsed < duration) {
                requestAnimationFrame(animation);
            } else {
                this.onScrollComplete();
            }
        };
        
        requestAnimationFrame(animation);
    }

    /**
     * Función de easing para movimiento natural
     */
    easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    /**
     * Se ejecuta cuando el scroll se completa
     */
    onScrollComplete() {
        // Emitir evento para otros componentes
        const event = new CustomEvent('scrollCTAComplete', {
            detail: { target: this.targetSection }
        });
        document.dispatchEvent(event);
    }

    /**
     * Da foco a la sección objetivo para accesibilidad
     */
    focusTargetSection() {
        setTimeout(() => {
            this.targetSection.focus();
            this.targetSection.scrollIntoView({ 
                behavior: this.prefersReducedMotion ? 'auto' : 'smooth',
                block: 'start'
            });
        }, this.prefersReducedMotion ? 0 : 800);
    }

    /**
     * Agrega efecto hover mejorado
     */
    addHoverEffect() {
        const arrowDot = this.scrollCTA.querySelector('.scroll-arrow-dot');
        if (arrowDot) {
            arrowDot.style.transform = 'translateY(12px)';
        }
    }

    /**
     * Remueve efecto hover
     */
    removeHoverEffect() {
        const arrowDot = this.scrollCTA.querySelector('.scroll-arrow-dot');
        if (arrowDot) {
            arrowDot.style.transform = '';
        }
    }

    /**
     * Métodos públicos para control externo
     */
    pause() {
        // Pausar animaciones si es necesario
        const arrowDot = this.scrollCTA.querySelector('.scroll-arrow-dot');
        if (arrowDot && !this.prefersReducedMotion) {
            arrowDot.style.animationPlayState = 'paused';
        }
    }

    resume() {
        // Reanudar animaciones
        const arrowDot = this.scrollCTA.querySelector('.scroll-arrow-dot');
        if (arrowDot && !this.prefersReducedMotion) {
            arrowDot.style.animationPlayState = 'running';
        }
    }

    destroy() {
        // Limpieza de event listeners y recursos
        if (this.scrollCTA) {
            this.scrollCTA.removeEventListener('click', this.scrollToSection);
            this.scrollCTA.removeEventListener('keydown', this.scrollToSection);
            this.scrollCTA.removeEventListener('focus', this.setupEventListeners);
            this.scrollCTA.removeEventListener('mouseenter', this.addHoverEffect);
            this.scrollCTA.removeEventListener('mouseleave', this.removeHoverEffect);
        }
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.scrollCTA = new ScrollCTA();
});

// Exportar para uso en módulos
export default ScrollCTA;