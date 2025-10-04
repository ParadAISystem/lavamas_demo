/**
 * The White Box & LavaMas - Funcionalidades de mapas y ubicaciones
 * Maneja filtros, direcciones y búsqueda de sucursales
 */

class MapsManager {
    constructor() {
        this.locations = this.getLocationsData();
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.setupFilters();
        this.setupLocationCards();
        this.setupPostalCodeSearch();
        this.setupMapIntegration();
    }

    /**
     * Datos de ubicaciones (en producción, esto vendría de una API)
     */
    getLocationsData() {
        return {
            whitebox: [
                {
                    id: 'whitebox-1',
                    name: 'Sucursal Centro',
                    address: 'Av. Reforma 123, Col. Centro, CDMX',
                    coordinates: { lat: 19.4326, lng: -99.1332 },
                    phone: '+52 55 1234 5678',
                    services: ['lavado-seco', 'planchado', 'cuidado-especial']
                },
                {
                    id: 'whitebox-2',
                    name: 'Sucursal Polanco',
                    address: 'Calle Aristóteles 234, Polanco, CDMX',
                    coordinates: { lat: 19.4285, lng: -99.1943 },
                    phone: '+52 55 1234 5679',
                    services: ['lavado-seco', 'planchado']
                },
                {
                    id: 'whitebox-3',
                    name: 'Sucursal Santa Fe',
                    address: 'Av. Santa Fe 345, Santa Fe, CDMX',
                    coordinates: { lat: 19.3607, lng: -99.2718 },
                    phone: '+52 55 1234 5680',
                    services: ['lavado-seco', 'planchado', 'servicio-express']
                },
                {
                    id: 'whitebox-4',
                    name: 'Sucursal Roma',
                    address: 'Calle Orizaba 456, Roma Norte, CDMX',
                    coordinates: { lat: 19.4183, lng: -99.1578 },
                    phone: '+52 55 1234 5681',
                    services: ['lavado-seco', 'cuidado-especial']
                },
                {
                    id: 'whitebox-5',
                    name: 'Sucursal Condesa',
                    address: 'Av. Amsterdam 567, Condesa, CDMX',
                    coordinates: { lat: 19.4116, lng: -99.1687 },
                    phone: '+52 55 1234 5682',
                    services: ['planchado', 'cuidado-especial']
                }
            ],
            lavamas: [
                {
                    id: 'lavamas-1',
                    name: 'Sucursal Del Valle',
                    address: 'Av. Insurgentes 789, Del Valle, CDMX',
                    coordinates: { lat: 19.3897, lng: -99.1628 },
                    phone: '+52 55 1234 5683',
                    services: ['lavado-seco', 'planchado', 'servicio-integral']
                },
                {
                    id: 'lavamas-2',
                    name: 'Sucursal Narvarte',
                    address: 'Calle Luz Saviñón 890, Narvarte, CDMX',
                    coordinates: { lat: 19.3948, lng: -99.1567 },
                    phone: '+52 55 1234 5684',
                    services: ['lavado-seco', 'servicio-express']
                },
                {
                    id: 'lavamas-3',
                    name: 'Sucursal Coyoacán',
                    address: 'Av. Universidad 901, Coyoacán, CDMX',
                    coordinates: { lat: 19.3326, lng: -99.1628 },
                    phone: '+52 55 1234 5685',
                    services: ['lavado-seco', 'planchado', 'cuidado-especial']
                },
                {
                    id: 'lavamas-4',
                    name: 'Sucursal Tlalpan',
                    address: 'Calzada de Tlalpan 012, Tlalpan, CDMX',
                    coordinates: { lat: 19.2870, lng: -99.1673 },
                    phone: '+52 55 1234 5686',
                    services: ['servicio-integral', 'servicio-express']
                },
                {
                    id: 'lavamas-5',
                    name: 'Sucursal Lindavista',
                    address: 'Av. Insurgentes Norte 123, Lindavista, CDMX',
                    coordinates: { lat: 19.4876, lng: -99.1289 },
                    phone: '+52 55 1234 5687',
                    services: ['lavado-seco', 'planchado']
                }
            ]
        };
    }

    /**
     * Configura los filtros de marca
     */
    setupFilters() {
        const filterButtons = document.querySelectorAll('.brand-filter');

        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const brand = button.dataset.brand;

                // Actualizar estado de botones
                this.updateFilterButtons(button);

                // Aplicar filtro
                this.applyFilter(brand);

                // Anunciar cambio
                this.announceFilterChange(brand);
            });
        });
    }

    /**
     * Actualiza el estado visual de los botones de filtro
     */
    updateFilterButtons(activeButton) {
        const filterButtons = document.querySelectorAll('.brand-filter');

        filterButtons.forEach(button => {
            button.classList.remove('filter-active');
            button.classList.add('filter-inactive');
            button.setAttribute('aria-pressed', 'false');
        });

        activeButton.classList.remove('filter-inactive');
        activeButton.classList.add('filter-active');
        activeButton.setAttribute('aria-pressed', 'true');
    }

    /**
     * Aplica el filtro de marca
     */
    applyFilter(brand) {
        this.currentFilter = brand;
        const locationContainers = document.querySelectorAll('.brand-locations');

        locationContainers.forEach(container => {
            const containerBrand = container.dataset.brand;

            if (brand === 'all' || containerBrand === brand) {
                container.style.display = 'block';
                container.setAttribute('aria-hidden', 'false');
            } else {
                container.style.display = 'none';
                container.setAttribute('aria-hidden', 'true');
            }
        });

        // Actualizar mapa (simulado)
        this.updateMap(brand);
    }

    /**
     * Configura las tarjetas de ubicación
     */
    setupLocationCards() {
        const locationCards = document.querySelectorAll('.location-card');

        locationCards.forEach(card => {
            // Click en la tarjeta para mostrar en el mapa
            card.addEventListener('click', (e) => {
                // Si el clic fue en un botón, no procesar como selección de ubicación
                if (e.target.closest('button') || e.target.closest('a')) {
                    return;
                }
                
                const locationId = card.dataset.location;
                this.selectLocation(locationId);
            });

            // Hover effects
            card.addEventListener('mouseenter', () => {
                this.highlightLocation(card.dataset.location);
            });

            card.addEventListener('mouseleave', () => {
                this.unhighlightLocation(card.dataset.location);
            });

            // Botones "Cómo llegar"
            const directionsButtons = card.querySelectorAll('.get-directions');
            directionsButtons.forEach(button => {
                button.addEventListener('click', () => {
                    const address = button.dataset.address;
                    this.getDirections(address);
                });
            });

            // Enlaces "Solicitar cotización"
            const quoteLinks = card.querySelectorAll('a[href^="contacto.html"]');
            quoteLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    // Ya tienen los parámetros en el href, solo añadimos funcionalidad adicional si es necesario
                    const locationId = card.dataset.location;
                    const location = this.getLocationById(locationId);
                    
                    if (location) {
                        // Guardar selección actual para posible uso posterior
                        sessionStorage.setItem('selectedLocation', JSON.stringify(location));
                    }
                });
            });
        });
    }

    /**
     * Configura la búsqueda por código postal
     */
    setupPostalCodeSearch() {
        const postalInput = document.getElementById('postal-code');
        const searchButton = document.getElementById('search-postal');

        if (!postalInput || !searchButton) return;

        const performSearch = () => {
            const postalCode = postalInput.value.trim();

            if (!postalCode) {
                this.showPostalCodeError('Por favor ingresa un código postal');
                return;
            }

            if (!this.validatePostalCode(postalCode)) {
                this.showPostalCodeError('Ingresa un código postal válido de 5 dígitos');
                return;
            }

            this.searchByPostalCode(postalCode);
        };

        searchButton.addEventListener('click', performSearch);

        postalInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch();
            }
        });

        postalInput.addEventListener('input', () => {
            this.clearPostalCodeError();
        });
    }

    /**
     * Valida código postal
     */
    validatePostalCode(postalCode) {
        const postalRegex = /^\d{5}$/;
        return postalRegex.test(postalCode);
    }

    /**
     * Busca sucursales por código postal
     */
    searchByPostalCode(postalCode) {
        // Simular búsqueda (en producción, usar API de geocodificación)
        const nearbyLocations = this.findNearbyLocations(postalCode);

        if (nearbyLocations.length === 0) {
            this.showPostalCodeError('No encontramos sucursales cerca de ese código postal');
            return;
        }

        // Mostrar resultados
        this.showPostalCodeResults(nearbyLocations, postalCode);

        // Anunciar resultados
        if (window.announce) {
            window.announce(`Encontradas ${nearbyLocations.length} sucursales cerca del código postal ${postalCode}`);
        }
    }

    /**
     * Encuentra ubicaciones cercanas (simulado)
     */
    findNearbyLocations(postalCode) {
        // En producción, usar distancia real entre coordenadas
        // Por ahora, devolver algunas ubicaciones como ejemplo
        const allLocations = [
            ...this.locations.whitebox.slice(0, 2),
            ...this.locations.lavamas.slice(0, 1)
        ];

        return allLocations;
    }

    /**
     * Muestra resultados de búsqueda por código postal
     */
    showPostalCodeResults(locations, postalCode) {
        // Aplicar filtro para mostrar solo resultados cercanos
        this.applyFilter('all');

        // Resaltar ubicaciones cercanas
        locations.forEach(location => {
            const card = document.querySelector(`[data-location="${location.id}"]`);
            if (card) {
                card.classList.add('ring-2', 'ring-blue-500', 'ring-opacity-50');
            }
        });

        // Mostrar mensaje de resultados
        this.showPostalCodeSuccess(`Sucursales cerca del código postal ${postalCode}:`);
    }

    /**
     * Muestra error de búsqueda por código postal
     */
    showPostalCodeError(message) {
        this.showPostalCodeMessage(message, 'error');
    }

    /**
     * Muestra éxito de búsqueda por código postal
     */
    showPostalCodeSuccess(message) {
        this.showPostalCodeMessage(message, 'success');
    }

    /**
     * Muestra mensaje de búsqueda por código postal
     */
    showPostalCodeMessage(message, type) {
        const inputContainer = document.getElementById('postal-code').parentNode;
        let messageElement = document.getElementById('postal-search-message');

        if (!messageElement) {
            messageElement = document.createElement('div');
            messageElement.id = 'postal-search-message';
            messageElement.className = 'mt-2 text-sm';
            inputContainer.appendChild(messageElement);
        }

        messageElement.className = `mt-2 text-sm ${type === 'error' ? 'text-red-600' : 'text-green-600'}`;
        messageElement.textContent = message;
        messageElement.setAttribute('role', 'alert');
        messageElement.setAttribute('aria-live', 'polite');
    }

    /**
     * Limpia error de búsqueda por código postal
     */
    clearPostalCodeError() {
        const messageElement = document.getElementById('postal-search-message');
        if (messageElement) {
            messageElement.remove();
        }
    }

    /**
     * Configura integración con mapas
     */
    setupMapIntegration() {
        this.initializeMap();
        this.setupMapControls();
    }

    /**
     * Inicializa el mapa con iframe
     */
    initializeMap() {
        this.mapIframe = document.getElementById('map-iframe');
        this.mapStatus = document.getElementById('map-status');
        this.selectedLocationInfo = document.getElementById('selected-location-info');
        this.selectedLocationDetails = document.getElementById('selected-location-details');
        
        // Establecer vista inicial mostrando todas las ubicaciones
        this.showAllLocationsOnMap();
    }

    /**
     * Configura los controles del mapa
     */
    setupMapControls() {
        const zoomInButton = document.getElementById('zoom-in');
        const zoomOutButton = document.getElementById('zoom-out');
        const resetMapButton = document.getElementById('reset-map');

        if (zoomInButton) {
            zoomInButton.addEventListener('click', () => {
                this.zoomIn();
            });
        }

        if (zoomOutButton) {
            zoomOutButton.addEventListener('click', () => {
                this.zoomOut();
            });
        }

        if (resetMapButton) {
            resetMapButton.addEventListener('click', () => {
                this.resetMapView();
            });
        }
    }

    /**
     * Muestra todas las ubicaciones en el mapa
     */
    showAllLocationsOnMap() {
        // Calcular centro aproximado de todas las ubicaciones
        const allLocations = [...this.locations.whitebox, ...this.locations.lavamas];
        const centerLat = allLocations.reduce((sum, loc) => sum + loc.coordinates.lat, 0) / allLocations.length;
        const centerLng = allLocations.reduce((sum, loc) => sum + loc.coordinates.lng, 0) / allLocations.length;
        
        // Actualizar iframe del mapa con vista general
        this.updateMapView(centerLat, centerLng, 11);
        
        // Actualizar estado para accesibilidad
        this.updateMapStatus('Mostrando todas las sucursales en el mapa');
    }

    /**
     * Actualiza la vista del mapa
     */
    updateMapView(lat, lng, zoom = 15) {
        if (this.mapIframe) {
            const mapUrl = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15000!2d${lng}!3d${lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMznCsDIwJzAwLjAiTiA5OcKwMDAnMDAuMCJX!5e0!3m2!1ses!2smx!4v1234567890`;
            this.mapIframe.src = mapUrl;
        }
    }

    /**
     * Acercar el mapa
     */
    zoomIn() {
        // En un entorno real, esto interactuaría con la API de Google Maps
        // Con iframe, simulamos la funcionalidad
        this.updateMapStatus('Acercando el mapa');
        
        // Simular acercamiento recargando el iframe con un zoom mayor
        if (this.currentLocation) {
            const { lat, lng } = this.currentLocation.coordinates;
            this.updateMapView(lat, lng, 16);
        } else {
            // Si no hay ubicación seleccionada, usar el centro de CDMX
            this.updateMapView(19.4326, -99.1332, 12);
        }
    }

    /**
     * Alejar el mapa
     */
    zoomOut() {
        this.updateMapStatus('Alejando el mapa');
        
        // Simular alejamiento recargando el iframe con un zoom menor
        if (this.currentLocation) {
            const { lat, lng } = this.currentLocation.coordinates;
            this.updateMapView(lat, lng, 13);
        } else {
            // Si no hay ubicación seleccionada, usar el centro de CDMX
            this.updateMapView(19.4326, -99.1332, 10);
        }
    }

    /**
     * Restablecer la vista del mapa
     */
    resetMapView() {
        this.currentLocation = null;
        this.hideSelectedLocationInfo();
        this.showAllLocationsOnMap();
        this.clearLocationHighlights();
    }

    /**
     * Selecciona una ubicación y la muestra en el mapa
     */
    selectLocation(locationId) {
        const location = this.getLocationById(locationId);
        if (!location) return;

        // Guardar ubicación seleccionada
        this.currentLocation = location;

        // Actualizar mapa para centrarse en la ubicación
        const { lat, lng } = location.coordinates;
        this.updateMapView(lat, lng, 16);

        // Mostrar información de la ubicación seleccionada
        this.showSelectedLocationInfo(location);

        // Resaltar la tarjeta de la ubicación
        this.highlightLocationCard(locationId);

        // Actualizar estado para accesibilidad
        this.updateMapStatus(`Ubicación seleccionada: ${location.name}`);

        // Anunciar para lectores de pantalla
        if (window.announce) {
            window.announce(`Sucursal seleccionada: ${location.name}, ${location.address}`);
        }
    }

    /**
     * Muestra la información de la ubicación seleccionada
     */
    showSelectedLocationInfo(location) {
        if (!this.selectedLocationInfo || !this.selectedLocationDetails) return;

        // Obtener nombre de la marca
        const brandName = location.brand === 'whitebox' ? 'The White Box' : 'LavaMas';
        const brandColor = location.brand === 'whitebox' ? 'bg-gray-900' : 'bg-blue-600';

        // Generar HTML con la información
        const infoHTML = `
            <div class="flex items-start">
                <div class="w-3 h-3 ${brandColor} rounded-full mt-1.5 mr-3"></div>
                <div>
                    <div class="font-semibold text-gray-900">${location.name}</div>
                    <div class="text-sm text-gray-600 mt-1">${location.address}</div>
                    <div class="text-sm text-gray-600 mt-1">Teléfono: ${location.phone}</div>
                    <div class="mt-3 flex gap-2">
                        <a href="contacto.html?marca=${location.brand}&sucursal=${location.id.split('-')[1]}"
                           class="inline-flex items-center px-3 py-1.5 ${location.brand === 'whitebox' ? 'bg-gray-900 hover:bg-gray-800' : 'bg-blue-600 hover:bg-blue-700'} text-white text-sm font-medium rounded-md transition-colors focus-visible">
                            Solicitar cotización
                        </a>
                        <button onclick="window.mapsManager.getDirections('${location.address}')"
                                class="inline-flex items-center px-3 py-1.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50 transition-colors focus-visible">
                            Cómo llegar
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Actualizar contenido
        this.selectedLocationDetails.innerHTML = infoHTML;
        
        // Mostrar panel
        this.selectedLocationInfo.classList.remove('hidden');
    }

    /**
     * Oculta la información de la ubicación seleccionada
     */
    hideSelectedLocationInfo() {
        if (this.selectedLocationInfo) {
            this.selectedLocationInfo.classList.add('hidden');
        }
    }

    /**
     * Resalta la tarjeta de una ubicación
     */
    highlightLocationCard(locationId) {
        // Limpiar resaltados anteriores
        this.clearLocationHighlights();

        // Resaltar tarjeta seleccionada
        const card = document.querySelector(`.location-card[data-location="${locationId}"]`);
        if (card) {
            card.classList.add('ring-2', 'ring-blue-500', 'ring-opacity-70');
            
            // Hacer scroll a la tarjeta si no es visible
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    /**
     * Limpia todos los resaltados de ubicaciones
     */
    clearLocationHighlights() {
        const locationCards = document.querySelectorAll('.location-card');
        locationCards.forEach(card => {
            card.classList.remove('ring-2', 'ring-blue-500', 'ring-opacity-70');
        });
    }

    /**
     * Actualiza el estado del mapa para accesibilidad
     */
    updateMapStatus(message) {
        if (this.mapStatus) {
            this.mapStatus.textContent = message;
        }
    }

    /**
     * Actualiza el mapa según el filtro
     */
    updateMap(brand) {
        // Simular actualización del mapa
        console.log(`Mapa actualizado para mostrar: ${brand}`);

        if (window.announce) {
            const brandName = brand === 'all' ? 'todas las marcas' : brand;
            window.announce(`Mapa actualizado para mostrar ${brandName}`);
        }
    }

    /**
     * Resalta una ubicación en el mapa
     */
    highlightLocation(locationId) {
        console.log(`Resaltando ubicación: ${locationId}`);
        // En producción, actualizar el mapa para resaltar el marcador
    }

    /**
     * Quita el resaltado de una ubicación
     */
    unhighlightLocation(locationId) {
        console.log(`Quitando resaltado de ubicación: ${locationId}`);
        // En producción, quitar el resaltado del marcador
    }

    /**
     * Obtiene direcciones para una ubicación
     */
    getDirections(address) {
        // En producción, usar Google Maps, Waze, etc.
        const encodedAddress = encodeURIComponent(address);
        const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;

        // Abrir en nueva ventana
        window.open(mapsUrl, '_blank', 'noopener,noreferrer');

        // Anunciar acción
        if (window.announce) {
            window.announce(`Abriendo direcciones para ${address}`);
        }
    }

    /**
     * Muestra todas las ubicaciones
     */
    showAllLocations() {
        this.applyFilter('all');

        // Scroll a la sección de ubicaciones
        const locationsSection = document.querySelector('.brand-locations');
        if (locationsSection) {
            locationsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        if (window.announce) {
            window.announce('Mostrando todas las ubicaciones disponibles');
        }
    }

    /**
     * Anuncia cambio de filtro
     */
    announceFilterChange(brand) {
        const brandNames = {
            'all': 'todas las marcas',
            'whitebox': 'The White Box',
            'lavamas': 'LavaMas'
        };

        const brandName = brandNames[brand] || brand;

        if (window.announce) {
            window.announce(`Mostrando sucursales de ${brandName}`);
        }
    }

    /**
     * Obtiene ubicación por ID
     */
    getLocationById(locationId) {
        for (const [brand, locations] of Object.entries(this.locations)) {
            const location = locations.find(loc => loc.id === locationId);
            if (location) {
                return { ...location, brand };
            }
        }
        return null;
    }

    /**
     * Obtiene todas las ubicaciones de una marca
     */
    getLocationsByBrand(brand) {
        return this.locations[brand] || [];
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    // Solo inicializar en la página de ubicaciones
    if (window.location.pathname.includes('ubicacion.html')) {
        window.mapsManager = new MapsManager();
    }
});

// Exportar para uso en módulos
export default MapsManager;