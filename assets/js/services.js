/**
 * The White Box & LavaMas - Funcionalidades de servicios
 * Maneja tabs de marcas y navegación entre servicios
 */

class ServicesManager {
    constructor() {
        this.currentTab = 'whitebox';
        this.tabs = {
            whitebox: {
                button: document.getElementById('tab-whitebox'),
                panel: document.getElementById('panel-whitebox')
            },
            lavamas: {
                button: document.getElementById('tab-lavamas'),
                panel: document.getElementById('panel-lavamas')
            }
        };

        this.init();
    }

    init() {
        if (!this.tabs.whitebox.button || !this.tabs.whitebox.panel ||
            !this.tabs.lavamas.button || !this.tabs.lavamas.panel) {
            console.warn('Services elements not found, skipping initialization');
            return;
        }

        this.setupTabs();
        this.setupServiceCards();
        this.setupFAQ();
    }

    /**
     * Configura la funcionalidad de tabs
     */
    setupTabs() {
        // Configurar event listeners para botones de tab
        Object.entries(this.tabs).forEach(([brand, elements]) => {
            elements.button.addEventListener('click', () => {
                this.switchTab(brand);
            });
        });

        // Configurar navegación por teclado
        this.setupTabKeyboardNavigation();
    }

    /**
     * Cambia entre tabs
     */
    switchTab(targetBrand) {
        if (targetBrand === this.currentTab) {
            return;
        }

        const previousTab = this.currentTab;
        this.currentTab = targetBrand;

        // Actualizar estado visual
        this.updateTabStates();

        // Mostrar/ocultar paneles
        this.updatePanelVisibility();

        // Anunciar cambio
        this.announceTabChange(targetBrand, previousTab);

        // Guardar preferencia
        this.saveTabPreference(targetBrand);
    }

    /**
     * Actualiza el estado visual de los tabs
     */
    updateTabStates() {
        Object.entries(this.tabs).forEach(([brand, elements]) => {
            const isActive = brand === this.currentTab;

            if (isActive) {
                elements.button.classList.remove('tab-inactive');
                elements.button.classList.add('tab-active');
                elements.button.setAttribute('aria-selected', 'true');
            } else {
                elements.button.classList.remove('tab-active');
                elements.button.classList.add('tab-inactive');
                elements.button.setAttribute('aria-selected', 'false');
            }
        });
    }

    /**
     * Actualiza la visibilidad de los paneles
     */
    updatePanelVisibility() {
        Object.entries(this.tabs).forEach(([brand, elements]) => {
            const isVisible = brand === this.currentTab;

            if (isVisible) {
                elements.panel.classList.remove('hidden');
                elements.panel.setAttribute('aria-hidden', 'false');
            } else {
                elements.panel.classList.add('hidden');
                elements.panel.setAttribute('aria-hidden', 'true');
            }
        });
    }

    /**
     * Configura navegación por teclado para tabs
     */
    setupTabKeyboardNavigation() {
        const tabButtons = Object.values(this.tabs).map(tab => tab.button);

        tabButtons.forEach((button, index) => {
            button.addEventListener('keydown', (e) => {
                let targetIndex;

                switch (e.key) {
                    case 'ArrowLeft':
                        e.preventDefault();
                        targetIndex = index > 0 ? index - 1 : tabButtons.length - 1;
                        break;
                    case 'ArrowRight':
                        e.preventDefault();
                        targetIndex = index < tabButtons.length - 1 ? index + 1 : 0;
                        break;
                    case 'Home':
                        e.preventDefault();
                        targetIndex = 0;
                        break;
                    case 'End':
                        e.preventDefault();
                        targetIndex = tabButtons.length - 1;
                        break;
                    default:
                        return;
                }

                tabButtons[targetIndex].focus();
                tabButtons[targetIndex].click();
            });
        });
    }

    /**
     * Configura las tarjetas de servicio
     */
    setupServiceCards() {
        const serviceCards = document.querySelectorAll('.brand-panel .bg-white');

        serviceCards.forEach(card => {
            // Agregar efectos hover
            card.addEventListener('mouseenter', () => {
                this.highlightServiceCard(card);
            });

            card.addEventListener('mouseleave', () => {
                this.unhighlightServiceCard(card);
            });

            // Configurar botones de cotización
            const quoteButtons = card.querySelectorAll('a[href*="contacto.html"]');
            quoteButtons.forEach(button => {
                button.addEventListener('click', (e) => {
                    this.handleQuoteButtonClick(e, button);
                });
            });
        });
    }

    /**
     * Resalta una tarjeta de servicio
     */
    highlightServiceCard(card) {
        card.style.transform = 'translateY(-2px)';
        card.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.1)';
    }

    /**
     * Quita el resaltado de una tarjeta de servicio
     */
    unhighlightServiceCard(card) {
        card.style.transform = 'translateY(0)';
        card.style.boxShadow = '';
    }

    /**
     * Maneja clic en botón de cotización
     */
    handleQuoteButtonClick(e, button) {
        // Obtener parámetros del botón
        const url = new URL(button.href);
        const params = url.searchParams;

        // Agregar información adicional del contexto
        const card = button.closest('.bg-white');
        const serviceTitle = card.querySelector('h3').textContent;

        params.set('servicio-detalle', serviceTitle);

        // Actualizar URL
        url.search = params.toString();
        button.href = url.toString();

        // Anunciar acción
        if (window.announce) {
            window.announce(`Solicitando cotización para ${serviceTitle}`);
        }
    }

    /**
     * Configura la funcionalidad de FAQ
     */
    setupFAQ() {
        const faqToggles = document.querySelectorAll('.faq-toggle');

        faqToggles.forEach(toggle => {
            toggle.addEventListener('click', () => {
                this.toggleFAQ(toggle);
            });

            // Configurar navegación por teclado
            toggle.addEventListener('keydown', (e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    this.toggleFAQ(toggle);
                }
            });
        });
    }

    /**
     * Alterna la visibilidad de una pregunta FAQ
     */
    toggleFAQ(toggle) {
        const content = toggle.nextElementSibling;
        const isExpanded = toggle.getAttribute('aria-expanded') === 'true';

        // Alternar estado
        toggle.setAttribute('aria-expanded', !isExpanded);
        content.classList.toggle('hidden');

        // Animar icono
        const icon = toggle.querySelector('svg');
        if (icon) {
            icon.style.transform = isExpanded ? 'rotate(0deg)' : 'rotate(180deg)';
        }

        // Anunciar cambio
        const question = toggle.querySelector('h3').textContent;
        if (window.announce) {
            const action = isExpanded ? 'colapsada' : 'expandida';
            window.announce(`Pregunta "${question}" ${action}`);
        }
    }

    /**
     * Anuncia cambio de tab
     */
    announceTabChange(newBrand, previousBrand) {
        const brandNames = {
            'whitebox': 'The White Box',
            'lavamas': 'LavaMas'
        };

        const newBrandName = brandNames[newBrand] || newBrand;
        const previousBrandName = brandNames[previousBrand] || previousBrand;

        if (window.announce) {
            window.announce(`Cambiado de ${previousBrandName} a ${newBrandName}`);
        }
    }

    /**
     * Guarda la preferencia de tab
     */
    saveTabPreference(brand) {
        try {
            sessionStorage.setItem('services-active-tab', brand);
        } catch (e) {
            console.warn('No se pudo guardar la preferencia de tab:', e);
        }
    }

    /**
     * Carga la preferencia de tab guardada
     */
    loadTabPreference() {
        try {
            const savedTab = sessionStorage.getItem('services-active-tab');
            if (savedTab && this.tabs[savedTab]) {
                this.switchTab(savedTab);
            }
        } catch (e) {
            console.warn('No se pudo cargar la preferencia de tab:', e);
        }
    }

    /**
     * Obtiene información del servicio actual
     */
    getCurrentServiceInfo() {
        return {
            activeTab: this.currentTab,
            tabElements: this.tabs,
            totalTabs: Object.keys(this.tabs).length
        };
    }

    /**
     * Cambia al siguiente tab
     */
    nextTab() {
        const brands = Object.keys(this.tabs);
        const currentIndex = brands.indexOf(this.currentTab);
        const nextIndex = (currentIndex + 1) % brands.length;
        this.switchTab(brands[nextIndex]);
    }

    /**
     * Cambia al tab anterior
     */
    previousTab() {
        const brands = Object.keys(this.tabs);
        const currentIndex = brands.indexOf(this.currentTab);
        const previousIndex = currentIndex > 0 ? currentIndex - 1 : brands.length - 1;
        this.switchTab(brands[previousIndex]);
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    // Solo inicializar en la página de servicios
    if (window.location.pathname.includes('servicios.html')) {
        window.servicesManager = new ServicesManager();

        // Cargar preferencia guardada después de inicializar
        setTimeout(() => {
            window.servicesManager.loadTabPreference();
        }, 100);
    }
});

// Exportar para uso en módulos
export default ServicesManager;