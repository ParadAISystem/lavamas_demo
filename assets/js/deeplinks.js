/**
 * The White Box & LavaMas - Gestión de Deep Links y Parámetros de URL
 * Maneja la comunicación entre páginas mediante parámetros de URL
 */

class DeepLinksManager {
    constructor() {
        this.currentParams = new URLSearchParams(window.location.search);
        this.validParams = {
            'marca': ['whitebox', 'lavamas'],
            'sucursal': ['centro', 'polanco', 'santa-fe', 'roma', 'condesa', 'del-valle', 'narvarte', 'coyoacan', 'tlalpan', 'lindavista'],
            'servicio': ['lavado-seco', 'planchado', 'cuidado-especial', 'servicio-express', 'servicio-integral'],
            'servicio-detalle': null, // Cualquier valor es válido
            'nombre': null, // Cualquier valor es válido
            'correo': null, // Cualquier valor es válido
            'telefono': null, // Cualquier valor es válido
            'codigo-postal': null // Cualquier valor es válido
        };
        
        this.init();
    }

    init() {
        // Solo inicializar si hay parámetros en la URL
        if (this.currentParams.toString()) {
            this.processCurrentParams();
        }
        
        // Configurar listeners para cambios de parámetros
        this.setupParamListeners();
        
        // Exponer métodos globalmente para uso entre páginas
        window.deepLinksManager = this;
    }

    /**
     * Procesa los parámetros actuales de la URL
     */
    processCurrentParams() {
        // Validar todos los parámetros
        const validParams = this.validateParams(this.currentParams);
        
        if (Object.keys(validParams).length > 0) {
            // Guardar parámetros válidos en sessionStorage para persistencia
            this.saveParamsToStorage(validParams);
            
            // Anunciar para lectores de pantalla
            if (window.announce) {
                const paramCount = Object.keys(validParams).length;
                window.announce(`Página cargada con ${paramCount} parámetro${paramCount !== 1 ? 's' : ''} predefinido${paramCount !== 1 ? 's' : ''}`);
            }
            
            // Disparar evento personalizado
            this.dispatchParamsProcessedEvent(validParams);
        }
    }

    /**
     * Valida los parámetros de la URL
     */
    validateParams(params) {
        const validParams = {};
        
        for (const [param, value] of params.entries()) {
            if (this.validParams.hasOwnProperty(param)) {
                const validValues = this.validParams[param];
                
                // Si validValues es null, cualquier valor es válido
                if (validValues === null || validValues.includes(value)) {
                    validParams[param] = value;
                }
            }
        }
        
        return validParams;
    }

    /**
     * Guarda parámetros en sessionStorage
     */
    saveParamsToStorage(params) {
        try {
            // Obtener parámetros existentes
            const existingParams = JSON.parse(sessionStorage.getItem('twb-lavamas-params') || '{}');
            
            // Combinar con nuevos parámetros
            const updatedParams = { ...existingParams, ...params };
            
            // Guardar en sessionStorage
            sessionStorage.setItem('twb-lavamas-params', JSON.stringify(updatedParams));
        } catch (e) {
            console.warn('No se pudo guardar parámetros en sessionStorage:', e);
        }
    }

    /**
     * Carga parámetros desde sessionStorage
     */
    loadParamsFromStorage() {
        try {
            const storedParams = sessionStorage.getItem('twb-lavamas-params');
            return storedParams ? JSON.parse(storedParams) : {};
        } catch (e) {
            console.warn('No se pudo cargar parámetros desde sessionStorage:', e);
            return {};
        }
    }

    /**
     * Configura listeners para cambios en parámetros
     */
    setupParamListeners() {
        // Escuchar cambios en el historial del navegador
        window.addEventListener('popstate', (e) => {
            const newParams = new URLSearchParams(window.location.search);
            this.processCurrentParams();
        });
        
        // Si estamos en la página de contacto, configurar manejo especial
        if (window.location.pathname.includes('contacto.html')) {
            this.setupContactPageHandlers();
        }
        
        // Si estamos en la página de servicios, configurar manejo especial
        if (window.location.pathname.includes('servicios.html')) {
            this.setupServicesPageHandlers();
        }
        
        // Si estamos en la página de ubicación, configurar manejo especial
        if (window.location.pathname.includes('ubicacion.html')) {
            this.setupLocationsPageHandlers();
        }
    }

    /**
     * Configura manejadores específicos para la página de contacto
     */
    setupContactPageHandlers() {
        // Escuchar cuando se carguen parámetros
        document.addEventListener('paramsProcessed', (e) => {
            const params = e.detail;
            
            // Si hay parámetros de servicio, actualizar el formulario
            if (params.marca || params.servicio || params.sucursal) {
                this.updateContactForm(params);
            }
            
            // Si hay parámetros de usuario, prellenar campos
            if (params.nombre || params.correo || params.telefono) {
                this.updateUserFields(params);
            }
        });
        
        // Configurar botones para limpiar parámetros
        const clearParamsButton = document.getElementById('clear-params');
        if (clearParamsButton) {
            clearParamsButton.addEventListener('click', () => {
                this.clearAllParams();
            });
        }
    }

    /**
     * Configura manejadores específicos para la página de servicios
     */
    setupServicesPageHandlers() {
        // Escuchar cuando se carguen parámetros
        document.addEventListener('paramsProcessed', (e) => {
            const params = e.detail;
            
            // Si hay parámetro de marca, cambiar a esa pestaña
            if (params.marca && window.servicesManager) {
                window.servicesManager.switchTab(params.marca);
            }
        });
        
        // Mejorar los botones de cotización en las tarjetas de servicio
        this.enhanceServiceQuoteButtons();
    }

    /**
     * Configura manejadores específicos para la página de ubicación
     */
    setupLocationsPageHandlers() {
        // Escuchar cuando se carguen parámetros
        document.addEventListener('paramsProcessed', (e) => {
            const params = e.detail;
            
            // Si hay parámetro de marca, filtrar por esa marca
            if (params.marca && window.mapsManager) {
                window.mapsManager.filterByBrand(params.marca);
            }
            
            // Si hay parámetro de código postal, buscar por CP
            if (params['codigo-postal']) {
                const postalCodeInput = document.getElementById('postal-code');
                if (postalCodeInput) {
                    postalCodeInput.value = params['codigo-postal'];
                    // Disparar búsqueda
                    const searchButton = document.getElementById('search-postal');
                    if (searchButton) {
                        searchButton.click();
                    }
                }
            }
        });
    }

    /**
     * Actualiza el formulario de contacto con parámetros
     */
    updateContactForm(params) {
        // Esperar a que el formulario esté disponible
        const waitForForm = () => {
            const form = document.getElementById('cotizacion-form');
            if (!form) {
                setTimeout(waitForForm, 100);
                return;
            }
            
            // Actualizar campos del formulario
            Object.entries(params).forEach(([param, value]) => {
                const field = form.querySelector(`#${param}`);
                if (field) {
                    // Para selects, verificar que la opción exista
                    if (field.tagName === 'SELECT') {
                        const option = field.querySelector(`option[value="${value}"]`);
                        if (option) {
                            field.value = value;
                            // Disparar evento change para posibles dependencias
                            field.dispatchEvent(new Event('change', { bubbles: true }));
                        }
                    } else {
                        field.value = value;
                    }
                    
                    // Marcar como prellenado para UX
                    field.classList.add('bg-blue-50');
                    
                    // Anunciar para lectores de pantalla
                    if (window.announce) {
                        const label = field.labels[0]?.textContent || param;
                        window.announce(`Campo ${label} prellenado: ${value}`);
                    }
                }
            });
            
            // Hacer scroll al formulario
            setTimeout(() => {
                form.scrollIntoView({ behavior: 'smooth', block: 'start' });
                
                // Enfocar el primer campo vacío
                const firstEmptyField = form.querySelector('input:not([value]):not([type="hidden"]), select:not([value]), textarea:not([value])');
                if (firstEmptyField) {
                    firstEmptyField.focus();
                }
            }, 300);
        };
        
        waitForForm();
    }

    /**
     * Actualiza campos de usuario con parámetros
     */
    updateUserFields(params) {
        const form = document.getElementById('cotizacion-form');
        if (!form) return;
        
        // Campos de usuario
        const userFields = ['nombre', 'correo', 'telefono'];
        
        userFields.forEach(fieldName => {
            if (params[fieldName]) {
                const field = form.querySelector(`#${fieldName}`);
                if (field) {
                    field.value = params[fieldName];
                    field.classList.add('bg-blue-50');
                    
                    // Anunciar para lectores de pantalla
                    if (window.announce) {
                        const label = field.labels[0]?.textContent || fieldName;
                        window.announce(`Campo ${label} prellenado: ${params[fieldName]}`);
                    }
                }
            }
        });
    }

    /**
     * Mejora los botones de cotización en las tarjetas de servicio
     */
    enhanceServiceQuoteButtons() {
        const quoteButtons = document.querySelectorAll('a[href*="contacto.html"]');
        
        quoteButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                // Obtener parámetros existentes
                const currentParams = this.loadParamsFromStorage();
                
                // Obtener parámetros del botón
                const url = new URL(button.href);
                const buttonParams = Object.fromEntries(url.searchParams.entries());
                
                // Combinar parámetros
                const combinedParams = { ...currentParams, ...buttonParams };
                
                // Actualizar URL
                Object.entries(combinedParams).forEach(([key, value]) => {
                    url.searchParams.set(key, value);
                });
                
                button.href = url.toString();
                
                // Anunciar acción
                if (window.announce) {
                    window.announce('Redirigiendo a formulario de cotización con parámetros predefinidos');
                }
            });
        });
    }

    /**
     * Crea una URL con parámetros
     */
    createUrl(basePath, params = {}) {
        const url = new URL(basePath, window.location.origin);
        
        // Obtener parámetros existentes de sessionStorage
        const existingParams = this.loadParamsFromStorage();
        
        // Combinar parámetros existentes con nuevos
        const combinedParams = { ...existingParams, ...params };
        
        // Agregar parámetros a la URL
        Object.entries(combinedParams).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== '') {
                url.searchParams.set(key, value);
            }
        });
        
        return url.toString();
    }

    /**
     * Navega a una página con parámetros
     */
    navigateTo(path, params = {}) {
        const url = this.createUrl(path, params);
        window.location.href = url;
    }

    /**
     * Actualiza parámetros en la URL actual sin recargar la página
     */
    updateParams(params = {}) {
        const url = new URL(window.location);
        
        // Actualizar parámetros
        Object.entries(params).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== '') {
                url.searchParams.set(key, value);
            } else {
                url.searchParams.delete(key);
            }
        });
        
        // Actualizar URL sin recargar
        window.history.pushState({}, '', url);
        
        // Procesar nuevos parámetros
        this.currentParams = url.searchParams;
        this.processCurrentParams();
    }

    /**
     * Limpia todos los parámetros
     */
    clearAllParams() {
        // Limpiar URL
        const url = new URL(window.location);
        url.search = '';
        window.history.pushState({}, '', url);
        
        // Limpiar sessionStorage
        sessionStorage.removeItem('twb-lavamas-params');
        
        // Actualizar parámetros actuales
        this.currentParams = new URLSearchParams();
        
        // Anunciar limpieza
        if (window.announce) {
            window.announce('Parámetros limpiados');
        }
        
        // Recargar página para actualizar estado
        window.location.reload();
    }

    /**
     * Obtiene parámetros actuales
     */
    getCurrentParams() {
        return Object.fromEntries(this.currentParams.entries());
    }

    /**
     * Dispara evento personalizado cuando se procesan parámetros
     */
    dispatchParamsProcessedEvent(params) {
        const event = new CustomEvent('paramsProcessed', {
            detail: params,
            bubbles: true,
            cancelable: true
        });
        
        document.dispatchEvent(event);
    }

    /**
     * Verifica si hay parámetros válidos en la URL
     */
    hasValidParams() {
        const validParams = this.validateParams(this.currentParams);
        return Object.keys(validParams).length > 0;
    }

    /**
     * Obtiene un parámetro específico
     */
    getParam(paramName) {
        return this.currentParams.get(paramName);
    }

    /**
     * Establece un parámetro específico
     */
    setParam(paramName, value) {
        if (value !== null && value !== undefined && value !== '') {
            this.currentParams.set(paramName, value);
        } else {
            this.currentParams.delete(paramName);
        }
        
        this.updateParams(Object.fromEntries(this.currentParams.entries()));
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.deepLinksManager = new DeepLinksManager();
});

// Exportar para uso en módulos
export default DeepLinksManager;