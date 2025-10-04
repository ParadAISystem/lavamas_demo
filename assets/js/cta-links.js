/**
 * Módulo para gestionar enlaces CTA parametrizados
 * Implementa la funcionalidad para que los enlaces de "Solicitar cotización"
 * pasen los parámetros correctos a la página de contacto usando el DeepLinksManager
 */

// Import dinámico para evitar problemas de dependencia circular
let DeepLinksManager;

// Función para obtener el DeepLinksManager de forma asíncrona
async function getDeepLinksManager() {
    if (!DeepLinksManager) {
        const module = await import('./deeplinks.js');
        DeepLinksManager = module.DeepLinksManager;
    }
    return DeepLinksManager;
}

class CTALinksManager {
    constructor() {
        this.deeplinksManager = null;
        this.init();
    }

    /**
     * Inicializa el gestor de enlaces CTA
     */
    async init() {
        // Esperar a que el DOM esté completamente cargado
        document.addEventListener('DOMContentLoaded', async () => {
            // Inicializar DeepLinksManager de forma asíncrona
            const DeepLinksManagerClass = await getDeepLinksManager();
            this.deeplinksManager = new DeepLinksManagerClass();
            
            this.setupCTALinks();
            this.setupServiceCards();
            this.setupLocationCards();
        });
    }

    /**
     * Configura los enlaces CTA principales
     */
    setupCTALinks() {
        // Enlaces CTA en el header
        const headerCTALinks = document.querySelectorAll('nav a[href="contacto.html"], nav a[href="./contacto.html"]');
        headerCTALinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.deeplinksManager.navigateToContact();
            });
        });

        // Enlaces CTA en secciones principales
        const mainCTALinks = document.querySelectorAll('a[href="contacto.html"], a[href="./contacto.html"]');
        mainCTALinks.forEach(link => {
            // Evitar duplicar eventos en los enlaces del header
            if (!link.closest('nav')) {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.deeplinksManager.navigateToContact();
                });
            }
        });
    }

    /**
     * Configura las tarjetas de servicios para pasar parámetros específicos
     */
    setupServiceCards() {
        // Tarjetas de servicios en la página de servicios
        const serviceCards = document.querySelectorAll('.brand-panel a[href^="contacto.html?"]');
        serviceCards.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Extraer parámetros del href
                const url = new URL(link.href, window.location.origin);
                const params = {
                    marca: url.searchParams.get('marca') || '',
                    servicio: url.searchParams.get('servicio') || ''
                };

                // Navegar a contacto con parámetros
                this.deeplinksManager.navigateToContact(params);
            });
        });
    }

    /**
     * Configura las tarjetas de ubicaciones para pasar parámetros específicos
     */
    setupLocationCards() {
        // Tarjetas de ubicaciones en la página de ubicaciones
        const locationCards = document.querySelectorAll('.location-card a[href^="contacto.html?"]');
        locationCards.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Extraer parámetros del href
                const url = new URL(link.href, window.location.origin);
                const params = {
                    marca: url.searchParams.get('marca') || '',
                    sucursal: url.searchParams.get('sucursal') || ''
                };

                // Navegar a contacto con parámetros
                this.deeplinksManager.navigateToContact(params);
            });
        });

        // Botones de búsqueda por código postal
        const postalCodeButton = document.getElementById('search-postal');
        if (postalCodeButton) {
            postalCodeButton.addEventListener('click', () => {
                const postalCodeInput = document.getElementById('postal-code');
                const postalCode = postalCodeInput ? postalCodeInput.value.trim() : '';
                
                if (postalCode && /^\d{5}$/.test(postalCode)) {
                    this.deeplinksManager.navigateToContact({ 
                        codigoPostal: postalCode 
                    });
                } else if (postalCodeInput) {
                    // Mostrar mensaje de error si el código postal no es válido
                    postalCodeInput.setCustomValidity('Por favor ingresa un código postal válido de 5 dígitos');
                    postalCodeInput.reportValidity();
                }
            });
        }
    }

    /**
     * Configura enlaces CTA con parámetros personalizados
     * @param {string} selector - Selector CSS para los enlaces
     * @param {Object} params - Parámetros a pasar
     */
    setupCustomCTALinks(selector, params) {
        const links = document.querySelectorAll(selector);
        links.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.deeplinksManager.navigateToContact(params);
            });
        });
    }

    /**
     * Crea un enlace CTA con parámetros dinámicos
     * @param {Object} params - Parámetros para el enlace
     * @param {string} text - Texto del enlace
     * @param {string} className - Clases CSS adicionales
     * @returns {HTMLAnchorElement} - Elemento de enlace creado
     */
    createCTALink(params, text = 'Solicitar cotización', className = '') {
        const link = document.createElement('a');
        link.href = '#';
        link.textContent = text;
        link.className = className;
        
        link.addEventListener('click', (e) => {
            e.preventDefault();
            this.deeplinksManager.navigateToContact(params);
        });
        
        return link;
    }
}

// Exportar la clase para su uso en otros módulos
export { CTALinksManager };

// Inicializar el gestor de enlaces CTA si este archivo se carga directamente
if (typeof window !== 'undefined') {
    // Esperar a que el DOM esté listo para inicializar
    document.addEventListener('DOMContentLoaded', () => {
        window.ctaLinksManager = new CTALinksManager();
    });
}