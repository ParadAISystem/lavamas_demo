/**
 * Módulo de selectores comunes para optimizar consultas al DOM
 * Centraliza todos los selectores utilizados en la aplicación para evitar duplicaciones
 */

// Selectores comunes utilizados en toda la aplicación
const selectors = {
    // Navegación
    header: 'header',
    nav: 'nav',
    mobileMenuButton: '.mobile-menu-button',
    mobileMenu: '.mobile-menu',
    
    // Hero
    hero: '.hero',
    heroSwitch: '.hero-switch',
    spotlight: '.spotlight',
    heroLogo: '.hero-logo',
    
    // Formularios
    forms: 'form',
    contactForm: '#contact-form',
    formInputs: 'input, select, textarea',
    requiredFields: '[required]',
    
    // Servicios
    servicesSection: '.services-section',
    brandTabs: '[role="tab"]',
    brandPanels: '[role="tabpanel"]',
    serviceCards: '.service-card',
    
    // Ubicaciones
    locationsSection: '.locations-section',
    locationCards: '.location-card',
    mapContainer: '.map-container',
    postalCodeInput: '#postal-code',
    searchPostalButton: '#search-postal',
    
    // Contacto
    contactSection: '.contact-section',
    contactInfo: '.contact-info',
    whatsappLink: '.whatsapp-link',
    phoneLink: '.phone-link',
    
    // Componentes reutilizables
    buttons: 'button',
    links: 'a',
    ctaLinks: '.cta-link',
    skipLinks: '.skip-link',
    
    // Accesibilidad
    focusableElements: 'button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])',
    landmarks: 'header, footer, nav, main, aside, section',
    
    // Utilidades
    srOnly: '.sr-only',
    hiddenElements: '[hidden], .hidden',
    
    // Métodos para obtener elementos
    get: function(selector) {
        return document.querySelector(selector);
    },
    
    getAll: function(selector) {
        return document.querySelectorAll(selector);
    },
    
    // Métodos específicos para cada sección
    getHeader: function() {
        return this.get(this.header);
    },
    
    getNav: function() {
        return this.get(this.nav);
    },
    
    getHero: function() {
        return this.get(this.hero);
    },
    
    getHeroSwitch: function() {
        return this.get(this.heroSwitch);
    },
    
    getContactForm: function() {
        return this.get(this.contactForm);
    },
    
    getFormInputs: function(form = document) {
        return form.querySelectorAll(this.formInputs);
    },
    
    getRequiredFields: function(form = document) {
        return form.querySelectorAll(this.requiredFields);
    },
    
    getBrandTabs: function() {
        return this.getAll(this.brandTabs);
    },
    
    getBrandPanels: function() {
        return this.getAll(this.brandPanels);
    },
    
    getServiceCards: function() {
        return this.getAll(this.serviceCards);
    },
    
    getLocationCards: function() {
        return this.getAll(this.locationCards);
    },
    
    getMapContainer: function() {
        return this.get(this.mapContainer);
    },
    
    getPostalCodeInput: function() {
        return this.get(this.postalCodeInput);
    },
    
    getSearchPostalButton: function() {
        return this.get(this.searchPostalButton);
    },
    
    getFocusableElements: function(container = document) {
        return container.querySelectorAll(this.focusableElements);
    },
    
    // Método para verificar si un elemento existe
    exists: function(selector) {
        return this.get(selector) !== null;
    },
    
    // Método para obtener elementos dentro de un contenedor específico
    findInContainer: function(container, selector) {
        return container.querySelector(selector);
    },
    
    findAllInContainer: function(container, selector) {
        return container.querySelectorAll(selector);
    }
};

// Exportar el objeto de selectores
export { selectors };

// Exponer globalmente para compatibilidad
if (typeof window !== 'undefined') {
    window.selectors = selectors;
}