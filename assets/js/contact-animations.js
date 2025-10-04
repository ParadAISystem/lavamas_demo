/**
 * Animaciones para la página de contacto
 * Implementa animaciones de entrada para las tarjetas de contacto
 * respentando prefers-reduced-motion y optimizando rendimiento
 */

import { gsap } from 'https://cdn.skypack.dev/gsap@3.12.2';

class ContactAnimations {
    constructor() {
        this.contactCards = null;
        this.animationConfig = {
            duration: 0.6,
            stagger: 0.15,
            ease: 'power2.out'
        };
        
        this.init();
    }

    init() {
        // Esperar a que el DOM esté completamente cargado
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupAnimations());
        } else {
            this.setupAnimations();
        }
    }

    setupAnimations() {
        this.contactCards = document.querySelectorAll('.contact-card');
        
        if (!this.contactCards.length) return;

        // Verificar preferencia de movimiento reducido
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        if (prefersReducedMotion) {
            // Para usuarios que prefieren reducción de movimiento, solo mostramos los elementos
            this.showElementsImmediately();
            return;
        }

        // Configurar animación inicial
        this.setupInitialAnimation();
        
        // Configurar animaciones hover
        this.setupHoverAnimations();
        
        // Configurar responsive behavior
        this.setupResponsiveAnimations();
    }

    setupInitialAnimation() {
        // Estado inicial: ocultos y ligeramente desplazados hacia abajo
        gsap.set(this.contactCards, {
            opacity: 0,
            y: 30,
            transformPerspective: 1000
        });

        // Crear timeline para animación de entrada
        const tl = gsap.timeline({
            delay: 0.3, // Pequeño delay para que el usuario vea la página
            onComplete: () => {
                // Limpiar transform después de la animación para optimizar rendimiento
                gsap.set(this.contactCards, { clearProps: 'transform' });
            }
        });

        // Animar las tarjetas con stagger
        tl.to(this.contactCards, {
            opacity: 1,
            y: 0,
            duration: this.animationConfig.duration,
            stagger: this.animationConfig.stagger,
            ease: this.animationConfig.ease
        });
    }

    setupHoverAnimations() {
        this.contactCards.forEach(card => {
            // Animación hover con GSAP para mejor control
            const hoverAnimation = gsap.to(card, {
                y: -8,
                scale: 1.02,
                duration: 0.3,
                ease: 'power2.out',
                paused: true,
                // Forzar aceleración por GPU
                force3D: true
            });

            // Eventos mouse
            card.addEventListener('mouseenter', () => {
                const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                if (!prefersReducedMotion) {
                    hoverAnimation.play();
                }
            });

            card.addEventListener('mouseleave', () => {
                hoverAnimation.reverse();
            });

            // Eventos touch para dispositivos móviles
            card.addEventListener('touchstart', (e) => {
                const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                if (!prefersReducedMotion) {
                    hoverAnimation.play();
                    // Revertir después de un corto tiempo
                    setTimeout(() => hoverAnimation.reverse(), 200);
                }
            });
        });
    }

    setupResponsiveAnimations() {
        // Ajustar animaciones según el tamaño de pantalla
        const mm = gsap.matchMedia();

        mm.add('(max-width: 768px)', () => {
            // En móvil, reducir la intensidad de las animaciones
            this.animationConfig.duration = 0.4;
            this.animationConfig.stagger = 0.1;
        });

        mm.add('(min-width: 769px)', () => {
            // En desktop, usar la configuración completa
            this.animationConfig.duration = 0.6;
            this.animationConfig.stagger = 0.15;
        });
    }

    showElementsImmediately() {
        // Para usuarios con prefers-reduced-motion, mostrar elementos sin animación
        gsap.set(this.contactCards, {
            opacity: 1,
            y: 0,
            clearProps: 'all'
        });
    }

    // Método público para reiniciar animaciones si es necesario
    restartAnimations() {
        if (!this.contactCards.length) return;
        
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        if (!prefersReducedMotion) {
            gsap.fromTo(this.contactCards, 
                {
                    opacity: 0,
                    y: 20
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: this.animationConfig.duration,
                    stagger: this.animationConfig.stagger,
                    ease: this.animationConfig.ease
                }
            );
        }
    }

    // Cleanup method para liberar recursos
    destroy() {
        // Limpiar todas las animaciones de GSAP
        gsap.killTweensOf(this.contactCards);
        
        // Remover event listeners
        this.contactCards.forEach(card => {
            card.replaceWith(card.cloneNode(true));
        });
    }
}

// Inicializar las animaciones cuando el módulo se carga
const contactAnimations = new ContactAnimations();

// Exportar para posibles usos externos
export default contactAnimations;

// También hacerlo disponible globalmente para debugging
window.contactAnimations = contactAnimations;