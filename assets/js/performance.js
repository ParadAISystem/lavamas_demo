/**
 * Módulo para optimización de rendimiento del sitio web
 * Implementa técnicas para mejorar LCP, CLS y reducir el tamaño de transferencia
 */

class PerformanceOptimizer {
    constructor() {
        this.init();
    }

    /**
     * Inicializa el optimizador de rendimiento
     */
    init() {
        // Esperar a que el DOM esté completamente cargado
        document.addEventListener('DOMContentLoaded', () => {
            this.setupLazyLoading();
            this.optimizeImages();
            this.setupResourceHints();
            this.measurePerformance();
            this.setupIntersectionObserver();
        });

        // Optimizar la carga de fuentes
        this.optimizeFontLoading();
        
        // Prevenir CLS durante la carga
        this.preventCLS();
    }

    /**
     * Configura la carga diferida de imágenes
     */
    setupLazyLoading() {
        // Seleccionar todas las imágenes que no están en el viewport inicial
        const images = document.querySelectorAll('img[data-src], img:not([src]):not(.hero-image)');
        
        if ('loading' in HTMLImageElement.prototype) {
            // Usar lazy loading nativo del navegador
            images.forEach(img => {
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
                img.loading = 'lazy';
            });
        } else {
            // Fallback para navegadores que no soportan lazy loading nativo
            this.setupIntersectionObserverFallback(images);
        }
    }

    /**
     * Configura IntersectionObserver para lazy loading (fallback)
     * @param {NodeList} images - Lista de imágenes a optimizar
     */
    setupIntersectionObserverFallback(images) {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                        }
                        observer.unobserve(img);
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.01
            });

            images.forEach(img => imageObserver.observe(img));
        } else {
            // Fallback para navegadores muy antiguos
            images.forEach(img => {
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
            });
        }
    }

    /**
     * Optimiza la carga de imágenes
     */
    optimizeImages() {
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            // Añadir atributos de dimensiones para prevenir CLS
            if (!img.width && !img.style.width) {
                // Establecer dimensiones basadas en el contenedor si no están definidas
                const container = img.parentElement;
                if (container) {
                    const rect = container.getBoundingClientRect();
                    if (rect.width > 0) {
                        img.style.width = '100%';
                        img.style.height = 'auto';
                    }
                }
            }

            // Optimizar el formato de imagen si es posible
            if (img.src && !img.src.includes('data:') && !img.src.endsWith('.svg')) {
                // Convertir a WebP si el navegador lo soporta
                if (this.supportsWebP() && !img.src.includes('.webp')) {
                    const webpSrc = img.src.replace(/\.(jpg|jpeg|png)$/i, '.webp');
                    // Solo usar WebP si la imagen existe (evitar 404)
                    this.checkImageExists(webpSrc).then(exists => {
                        if (exists) {
                            img.src = webpSrc;
                        }
                    });
                }
            }
        });
    }

    /**
     * Configura sugerencias de recursos para precarga
     */
    setupResourceHints() {
        // Precargar fuentes críticas
        const fontPreload = document.createElement('link');
        fontPreload.rel = 'preload';
        fontPreload.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';
        fontPreload.as = 'style';
        fontPreload.onload = function() { this.rel = 'stylesheet'; };
        document.head.appendChild(fontPreload);

        // Precargar imágenes críticas del hero
        const heroImages = document.querySelectorAll('.hero-image');
        heroImages.forEach(img => {
            if (img.dataset.src) {
                const preloadLink = document.createElement('link');
                preloadLink.rel = 'preload';
                preloadLink.href = img.dataset.src;
                preloadLink.as = 'image';
                document.head.appendChild(preloadLink);
            }
        });

        // Preconectar a dominios externos
        const externalDomains = [
            'https://fonts.googleapis.com',
            'https://fonts.gstatic.com',
            'https://www.google.com'
        ];

        externalDomains.forEach(domain => {
            const preconnect = document.createElement('link');
            preconnect.rel = 'preconnect';
            preconnect.href = domain;
            preconnect.crossOrigin = 'anonymous';
            document.head.appendChild(preconnect);
        });
    }

    /**
     * Optimiza la carga de fuentes
     */
    optimizeFontLoading() {
        // Usar font-display: swap para todas las fuentes
        const style = document.createElement('style');
        style.textContent = `
            @font-face {
                font-family: 'Inter';
                font-style: normal;
                font-weight: 400 700;
                font-display: swap;
                src: url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Previene Cumulative Layout Shift (CLS)
     */
    preventCLS() {
        // Añadir dimensiones a elementos que pueden causar CLS
        const elementsThatNeedDimensions = [
            'img',
            'iframe',
            'video',
            '.service-card',
            '.location-card'
        ];

        elementsThatNeedDimensions.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                // Si el elemento no tiene dimensiones definidas
                if (!element.getAttribute('width') && !element.getAttribute('height')) {
                    // Establecer dimensiones basadas en el CSS calculado
                    const computedStyle = window.getComputedStyle(element);
                    if (computedStyle.width && computedStyle.height) {
                        element.style.width = computedStyle.width;
                        element.style.height = computedStyle.height;
                    }
                }
            });
        });
    }

    /**
     * Mide y reporta métricas de rendimiento
     */
    measurePerformance() {
        // Medir First Contentful Paint (FCP)
        const fcpObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            if (entries.length > 0) {
                const fcp = entries[0];
                console.log(`FCP: ${fcp.startTime}ms`);
                
                // Enviar a analítica si está disponible
                if (window.gtag) {
                    gtag('event', 'timing_complete', {
                        name: 'FCP',
                        value: Math.round(fcp.startTime),
                        event_category: 'Performance'
                    });
                }
            }
        });

        fcpObserver.observe({ entryTypes: ['paint'] });

        // Medir Largest Contentful Paint (LCP)
        const lcpObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            if (entries.length > 0) {
                const lcp = entries[entries.length - 1];
                console.log(`LCP: ${lcp.startTime}ms`);
                
                // Enviar a analítica si está disponible
                if (window.gtag) {
                    gtag('event', 'timing_complete', {
                        name: 'LCP',
                        value: Math.round(lcp.startTime),
                        event_category: 'Performance'
                    });
                }
            }
        });

        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

        // Medir Cumulative Layout Shift (CLS)
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
            list.getEntries().forEach(entry => {
                if (!entry.hadRecentInput) {
                    clsValue += entry.value;
                    console.log(`CLS: ${clsValue}`);
                    
                    // Enviar a analítica si está disponible
                    if (window.gtag && clsValue > 0.1) {
                        gtag('event', 'timing_complete', {
                            name: 'CLS',
                            value: Math.round(clsValue * 1000),
                            event_category: 'Performance'
                        });
                    }
                }
            });
        });

        clsObserver.observe({ entryTypes: ['layout-shift'] });
    }

    /**
     * Configura IntersectionObserver para optimizar la carga de secciones
     */
    setupIntersectionObserver() {
        // Observar secciones para cargar contenido solo cuando sean visibles
        const sections = document.querySelectorAll('section');
        
        if ('IntersectionObserver' in window) {
            const sectionObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const section = entry.target;
                        
                        // Cargar contenido diferido si existe
                        const deferredContent = section.querySelector('[data-deferred]');
                        if (deferredContent) {
                            deferredContent.innerHTML = deferredContent.dataset.deferred;
                            deferredContent.removeAttribute('data-deferred');
                        }
                        
                        // Marcar sección como visible
                        section.classList.add('visible');
                        
                        // Dejar de observar la sección
                        observer.unobserve(section);
                    }
                });
            }, {
                rootMargin: '100px 0px',
                threshold: 0.1
            });

            sections.forEach(section => sectionObserver.observe(section));
        }
    }

    /**
     * Verifica si el navegador soporta WebP
     * @returns {boolean} - True si el navegador soporta WebP
     */
    supportsWebP() {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    }

    /**
     * Verifica si una imagen existe
     * @param {string} url - URL de la imagen a verificar
     * @returns {Promise<boolean>} - True si la imagen existe
     */
    checkImageExists(url) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
            img.src = url;
        });
    }

    /**
     * Optimiza la ejecución de JavaScript para mejorar el rendimiento
     */
    optimizeJavaScript() {
        // Usar requestIdleCallback para tareas no críticas
        if ('requestIdleCallback' in window) {
            window.requestIdleCallback(() => {
                // Cargar scripts no críticos
                this.loadNonCriticalScripts();
            });
        } else {
            // Fallback para navegadores que no soportan requestIdleCallback
            setTimeout(() => {
                this.loadNonCriticalScripts();
            }, 1000);
        }
    }

    /**
     * Carga scripts no críticos de forma diferida
     */
    loadNonCriticalScripts() {
        // Implementar carga de scripts no críticos si es necesario
        // Por ejemplo: scripts de analítica, widgets de redes sociales, etc.
    }

    /**
     * Aplica optimizaciones adicionales para mejorar el rendimiento
     */
    applyOptimizations() {
        // Minificar el DOM si es posible
        this.minifyDOM();
        
        // Optimizar eventos
        this.optimizeEventListeners();
        
        // Reducir el uso de memoria
        this.reduceMemoryUsage();
    }

    /**
     * Minifica el DOM eliminando nodos de texto vacíos
     */
    minifyDOM() {
        const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );

        const textNodes = [];
        while (walker.nextNode()) {
            textNodes.push(walker.currentNode);
        }

        textNodes.forEach(node => {
            if (node.nodeValue.trim() === '' && node.parentElement.tagName !== 'SCRIPT' && node.parentElement.tagName !== 'STYLE') {
                node.parentNode.removeChild(node);
            }
        });
    }

    /**
     * Optimiza los event listeners para mejorar el rendimiento
     */
    optimizeEventListeners() {
        // Usar delegación de eventos para elementos dinámicos
        document.addEventListener('click', (e) => {
            // Manejar clics en elementos con atributos data-action
            if (e.target.dataset.action) {
                const action = e.target.dataset.action;
                // Ejecutar acción correspondiente
                this.handleAction(action, e.target);
            }
        });
    }

    /**
     * Maneja acciones basadas en atributos data-action
     * @param {string} action - Acción a ejecutar
     * @param {HTMLElement} element - Elemento que triggered la acción
     */
    handleAction(action, element) {
        // Implementar manejo de acciones
        console.log(`Action: ${action}`, element);
    }

    /**
     * Reduce el uso de memoria liberando referencias no necesarias
     */
    reduceMemoryUsage() {
        // Liberar referencias a objetos grandes cuando ya no se necesiten
        window.addEventListener('beforeunload', () => {
            // Limpiar caches y liberar memoria
            if ('caches' in window) {
                caches.keys().then(cacheNames => {
                    cacheNames.forEach(cacheName => {
                        caches.delete(cacheName);
                    });
                });
            }
        });
    }
}

// Exportar la clase para su uso en otros módulos
export { PerformanceOptimizer };

// Inicializar el optimizador de rendimiento si este archivo se carga directamente
if (typeof window !== 'undefined') {
    window.performanceOptimizer = new PerformanceOptimizer();
}