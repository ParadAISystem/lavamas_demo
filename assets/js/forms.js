/**
 * The White Box & LavaMas - Manejo de formularios
 * Validación accesible y envío de formularios
 */

class FormManager {
    constructor() {
        this.forms = document.querySelectorAll('form');
        this.init();
    }

    init() {
        this.forms.forEach(form => {
            this.setupForm(form);
        });
    }

    /**
     * Configura un formulario individual
     */
    setupForm(form) {
        // Solo configurar el formulario de cotización
        if (!form.id || form.id !== 'cotizacion-form') {
            return;
        }

        // Cargar parámetros desde URL
        this.loadFromQueryParams(form);
        
        this.setupValidation(form);
        this.setupSubmission(form);
        this.setupAccessibility(form);
        this.setupHoneypotProtection(form);
    }

    /**
     * Configura la validación del formulario
     */
    setupValidation(form) {
        const fields = form.querySelectorAll('input, select, textarea');

        fields.forEach(field => {
            // Validación en tiempo real
            field.addEventListener('blur', () => {
                this.validateField(field);
            });

            field.addEventListener('input', () => {
                // Limpiar errores al empezar a escribir
                if (field.getAttribute('aria-invalid') === 'true') {
                    this.clearFieldError(field);
                }
            });

            // Validación específica para teléfono
            if (field.type === 'tel') {
                field.addEventListener('input', (e) => {
                    this.formatPhoneNumber(e.target);
                });
            }
        });
    }

    /**
     * Valida un campo individual
     */
    validateField(field) {
        const errors = [];
        const value = field.value.trim();

        // Validación requerida
        if (field.hasAttribute('required') && !value) {
            errors.push('Este campo es requerido');
        }

        // Validaciones específicas por tipo
        if (value) {
            switch (field.type) {
                case 'email':
                    errors.push(...this.validateEmail(value));
                    break;
                case 'tel':
                    errors.push(...this.validatePhone(value));
                    break;
                case 'text':
                    if (field.name === 'nombre') {
                        errors.push(...this.validateName(value));
                    }
                    break;
            }

            // Validación de archivo
            if (field.type === 'file') {
                errors.push(...this.validateFile(field));
            }
        }

        // Mostrar errores
        if (errors.length > 0) {
            this.showFieldError(field, errors);
        } else {
            this.clearFieldError(field);
        }

        return errors.length === 0;
    }

    /**
     * Valida dirección de correo electrónico
     */
    validateEmail(email) {
        const errors = [];
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            errors.push('Ingresa un correo electrónico válido');
        }

        return errors;
    }

    /**
     * Valida número de teléfono
     */
    validatePhone(phone) {
        const errors = [];
        // Remover espacios y guiones para validación
        const cleanPhone = phone.replace(/[\s\-]/g, '');

        // Validar formato mexicano
        const phoneRegex = /^\+?52\d{10}$|^\d{10}$/;

        if (!phoneRegex.test(cleanPhone)) {
            errors.push('Ingresa un número de teléfono válido (10 dígitos)');
        }

        return errors;
    }

    /**
     * Valida nombre
     */
    validateName(name) {
        const errors = [];

        if (name.length < 2) {
            errors.push('El nombre debe tener al menos 2 caracteres');
        }

        if (name.length > 50) {
            errors.push('El nombre no puede tener más de 50 caracteres');
        }

        // Verificar que no contenga solo números
        if (/^\d+$/.test(name)) {
            errors.push('El nombre no puede contener solo números');
        }

        return errors;
    }

    /**
     * Valida archivo
     */
    validateFile(fileInput) {
        const errors = [];
        const file = fileInput.files[0];

        if (file) {
            // Verificar tamaño (5MB máximo)
            if (file.size > 5 * 1024 * 1024) {
                errors.push('El archivo no puede ser mayor a 5MB');
            }

            // Verificar tipo
            if (!file.type.startsWith('image/')) {
                errors.push('Solo se permiten archivos de imagen');
            }
        }

        return errors;
    }

    /**
     * Muestra errores de un campo
     */
    showFieldError(field, errors) {
        const errorElement = document.getElementById(`${field.id}-error`);
        if (errorElement) {
            errorElement.textContent = errors[0]; // Mostrar solo el primer error
            field.setAttribute('aria-invalid', 'true');
            field.classList.add('form-error');
        }
    }

    /**
     * Limpia errores de un campo
     */
    clearFieldError(field) {
        const errorElement = document.getElementById(`${field.id}-error`);
        if (errorElement) {
            errorElement.textContent = '';
            field.setAttribute('aria-invalid', 'false');
            field.classList.remove('form-error');
        }
    }

    /**
     * Formatea número de teléfono
     */
    formatPhoneNumber(input) {
        let value = input.value.replace(/\D/g, '');

        // Limitar a 10 dígitos
        if (value.length > 10) {
            value = value.slice(0, 10);
        }

        // Formatear como XXXX XXX XXX
        if (value.length >= 6) {
            value = `${value.slice(0, 4)} ${value.slice(4, 7)} ${value.slice(7)}`;
        } else if (value.length >= 4) {
            value = `${value.slice(0, 4)} ${value.slice(4)}`;
        }

        input.value = value;
    }

    /**
     * Configura el envío del formulario
     */
    setupSubmission(form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Validar todos los campos
            if (!this.validateForm(form)) {
                // Enfocar el primer campo con error
                const firstErrorField = form.querySelector('[aria-invalid="true"]');
                if (firstErrorField) {
                    firstErrorField.focus();
                    firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                return;
            }

            // Mostrar estado de carga
            this.setSubmittingState(form, true);

            try {
                // Simular envío (reemplazar con endpoint real)
                await this.submitForm(form);
            } catch (error) {
                this.showSubmissionError(form, error.message);
            } finally {
                this.setSubmittingState(form, false);
            }
        });
    }

    /**
     * Valida todo el formulario
     */
    validateForm(form) {
        const fields = form.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;

        fields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        // Validar checkbox de privacidad
        const privacyCheckbox = form.querySelector('#privacidad');
        if (privacyCheckbox && !privacyCheckbox.checked) {
            this.showFieldError(privacyCheckbox, ['Debes aceptar la política de privacidad']);
            isValid = false;
        }

        return isValid;
    }

    /**
     * Carga parámetros desde URL para prellenar formulario
     */
    loadFromQueryParams(form) {
        const urlParams = new URLSearchParams(window.location.search);
        
        // Mapeo de parámetros a campos del formulario
        const paramToField = {
            'marca': 'marca',
            'sucursal': 'sucursal',
            'servicio': 'servicio',
            'nombre': 'nombre',
            'correo': 'correo',
            'telefono': 'telefono'
        };

        // Procesar cada parámetro
        Object.entries(paramToField).forEach(([param, fieldId]) => {
            const value = urlParams.get(param);
            if (value) {
                const field = form.querySelector(`#${fieldId}`);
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
                        window.announce(`Campo ${field.labels[0]?.textContent || fieldId} prellenado: ${value}`);
                    }
                }
            }
        });

        // Si hay parámetros, hacer scroll al formulario
        if (urlParams.toString()) {
            setTimeout(() => {
                form.scrollIntoView({ behavior: 'smooth', block: 'start' });
                // Enfocar el primer campo vacío
                const firstEmptyField = form.querySelector('input:not([value]):not([type="hidden"]), select:not([value]), textarea:not([value])');
                if (firstEmptyField) {
                    firstEmptyField.focus();
                }
            }, 300);
        }
    }

    /**
     * Configura protección honeypot contra spam
     */
    setupHoneypotProtection(form) {
        const honeypotField = form.querySelector('#website');
        if (honeypotField) {
            // Si el campo honeypot tiene valor, es probablemente un bot
            form.addEventListener('submit', (e) => {
                if (honeypotField.value.trim() !== '') {
                    e.preventDefault();
                    // Registrar intento de spam (en producción, enviar a servidor)
                    console.warn('Posible intento de spam detectado');
                    
                    // Mostrar mensaje genérico para no alertar al bot
                    this.showSubmissionError(form, 'Ha ocurrido un error. Por favor, intenta más tarde.');
                }
            });
        }
    }

    /**
     * Configura mejoras de accesibilidad
     */
    setupAccessibility(form) {
        // Agregar descripciones para campos complejos
        this.addFieldDescriptions(form);

        // Configurar navegación por teclado
        this.setupKeyboardNavigation(form);

        // Configurar anuncios dinámicos
        this.setupDynamicAnnouncements(form);
        
        // Configurar agrupaciones lógicas
        this.setupFieldGroups(form);
        
        // Configurar indicadores de campos requeridos
        this.setupRequiredIndicators(form);
    }

    /**
     * Agrega descripciones para campos complejos
     */
    addFieldDescriptions(form) {
        const descriptions = {
            'archivo': 'Puedes subir una foto de las prendas para una mejor evaluación. Formatos aceptados: JPG, PNG, GIF. Tamaño máximo: 5MB.',
            'mensaje': 'Describe detalladamente tus necesidades: tipo de prenda, cantidad, tela, urgencia, etc.',
            'contacto-preferencia': 'Te contactaremos por el medio que prefieras para confirmar tu cotización.'
        };

        Object.entries(descriptions).forEach(([fieldId, description]) => {
            const field = document.getElementById(fieldId);
            if (field) {
                const descriptionId = `${fieldId}-description`;
                let descElement = document.getElementById(descriptionId);

                if (!descElement) {
                    descElement = document.createElement('div');
                    descElement.id = descriptionId;
                    descElement.className = 'mt-2 text-sm text-gray-500';
                    descElement.textContent = description;
                    field.parentNode.appendChild(descElement);
                }

                field.setAttribute('aria-describedby', descriptionId);
            }
        });
    }

    /**
     * Configura agrupaciones lógicas de campos
     */
    setupFieldGroups(form) {
        const fieldsets = form.querySelectorAll('fieldset');
        
        fieldsets.forEach(fieldset => {
            // Asegurar que cada fieldset tenga un legend accesible
            const legend = fieldset.querySelector('legend');
            if (legend) {
                // Hacer el legend visible para lectores de pantalla pero no necesariamente visualmente
                legend.setAttribute('aria-hidden', 'false');
                
                // Agregar ID para referencia
                if (!legend.id) {
                    legend.id = `${fieldset.id || 'fieldset'}-legend`;
                }
                
                // Asociar fieldset con su legend
                fieldset.setAttribute('aria-labelledby', legend.id);
            }
            
            // Agrupar campos relacionados
            const relatedFields = fieldset.querySelectorAll('input, select, textarea');
            relatedFields.forEach(field => {
                // Asociar campo con el fieldset
                field.setAttribute('aria-describedby', `${fieldset.id || 'fieldset'}-legend`);
            });
        });
    }

    /**
     * Configura indicadores de campos requeridos
     */
    setupRequiredIndicators(form) {
        const requiredFields = form.querySelectorAll('[required]');
        
        requiredFields.forEach(field => {
            // Asegurar que los campos requeridos tengan aria-required
            field.setAttribute('aria-required', 'true');
            
            // Mejorar indicadores visuales con aria-label si es necesario
            const label = form.querySelector(`label[for="${field.id}"]`);
            if (label && !label.textContent.includes('*')) {
                // El asterisco ya está en el HTML, pero aseguramos accesibilidad
                const labelText = label.textContent.trim();
                label.setAttribute('aria-label', `${labelText} (requerido)`);
            }
        });
    }

    /**
     * Configura navegación por teclado mejorada
     */
    setupKeyboardNavigation(form) {
        const fields = form.querySelectorAll('input, select, textarea, button[type="submit"]');

        fields.forEach((field, index) => {
            // Navegación con Enter (excepto en textarea y submit)
            field.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && field.type !== 'textarea' && field.type !== 'submit') {
                    e.preventDefault();
                    const nextField = fields[index + 1];
                    if (nextField) {
                        nextField.focus();
                    }
                }
                
                // Navegación con flechas para selects
                if (e.key === 'ArrowDown' && field.tagName === 'SELECT') {
                    e.preventDefault();
                    const nextField = fields[index + 1];
                    if (nextField) {
                        nextField.focus();
                    }
                }
                
                if (e.key === 'ArrowUp' && field.tagName === 'SELECT') {
                    e.preventDefault();
                    const prevField = fields[index - 1];
                    if (prevField) {
                        prevField.focus();
                    }
                }
                
                // Atajo para enviar formulario con Ctrl+Enter
                if (e.key === 'Enter' && e.ctrlKey && field.tagName !== 'BUTTON') {
                    e.preventDefault();
                    const submitButton = form.querySelector('button[type="submit"]');
                    if (submitButton) {
                        submitButton.click();
                    }
                }
            });
        });
        
        // Configurar Escape para cancelar
        form.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                // Limpiar errores o cancelar operación
                const errorFields = form.querySelectorAll('[aria-invalid="true"]');
                errorFields.forEach(field => {
                    this.clearFieldError(field);
                });
                
                // Anunciar cancelación
                if (window.announce) {
                    window.announce('Errores de validación limpiados');
                }
            }
        });
    }

    /**
     * Configura anuncios dinámicos mejorados
     */
    setupDynamicAnnouncements(form) {
        // Anunciar validación en tiempo real
        const fields = form.querySelectorAll('input, select, textarea');

        fields.forEach(field => {
            // Anunciar cuando se corrige un error
            field.addEventListener('input', () => {
                if (field.getAttribute('aria-invalid') === 'true') {
                    // Re-validar y anunciar si se corrigió
                    setTimeout(() => {
                        if (this.validateField(field)) {
                            if (window.announce) {
                                window.announce(`${field.labels[0]?.textContent || 'Campo'} corregido`);
                            }
                        }
                    }, 500);
                }
            });
            
            // Anunciar cambios en selects
            if (field.tagName === 'SELECT') {
                field.addEventListener('change', () => {
                    const selectedOption = field.options[field.selectedIndex];
                    if (window.announce) {
                        window.announce(`${field.labels[0]?.textContent || 'Campo'} cambiado a: ${selectedOption.text}`);
                    }
                });
            }
            
            // Anunciar cuando se enfoca un campo con error
            field.addEventListener('focus', () => {
                if (field.getAttribute('aria-invalid') === 'true') {
                    const errorElement = document.getElementById(`${field.id}-error`);
                    if (errorElement && errorElement.textContent) {
                        if (window.announce) {
                            window.announce(`Error en ${field.labels[0]?.textContent || 'campo'}: ${errorElement.textContent}`);
                        }
                    }
                }
            });
        });
        
        // Anunciar estado del formulario
        form.addEventListener('submit', () => {
            if (window.announce) {
                window.announce('Enviando formulario...');
            }
        });
    }

    /**
     * Establece el estado de envío
     */
    setSubmittingState(form, isSubmitting) {
        const submitButton = form.querySelector('#submit-button');
        const submitText = form.querySelector('#submit-text');
        const submitSpinner = form.querySelector('#submit-spinner');

        if (isSubmitting) {
            submitButton.disabled = true;
            submitText.textContent = 'Enviando...';
            submitSpinner.classList.remove('hidden');
        } else {
            submitButton.disabled = false;
            submitText.textContent = 'Enviar cotización';
            submitSpinner.classList.add('hidden');
        }
    }

    /**
     * Envía el formulario (simulado)
     */
    async submitForm(form) {
        // Simular delay de red
        await new Promise(resolve => setTimeout(resolve, 2000));

        const formData = new FormData(form);

        // Simular respuesta exitosa
        this.showSubmissionSuccess(form);

        // En producción, reemplazar con:
        // const response = await fetch('/api/cotizacion', {
        //     method: 'POST',
        //     body: formData
        // });
        // const result = await response.json();
    }

    /**
     * Serializa un formulario a objeto
     */
    serializeForm(form) {
        const formData = new FormData(form);
        const data = {};

        for (let [key, value] of formData.entries()) {
            // Ignorar honeypot
            if (key === 'website') continue;

            data[key] = value;
        }

        return data;
    }

    /**
     * Muestra mensaje de éxito mejorado
     */
    showSubmissionSuccess(form) {
        const statusElement = document.getElementById('form-status');

        statusElement.innerHTML = `
            <div class="bg-green-50 border border-green-200 rounded-md p-4" role="alert" aria-live="assertive">
                <div class="flex">
                    <div class="flex-shrink-0">
                        <svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                        </svg>
                    </div>
                    <div class="ml-3">
                        <h3 class="text-sm font-medium text-green-800">
                            ¡Cotización enviada exitosamente!
                        </h3>
                        <div class="mt-2 text-sm text-green-700">
                            <p>Hemos recibido tu solicitud. Te contactaremos en las próximas 2 horas para proporcionarte una cotización personalizada.</p>
                            <div class="mt-4">
                                <p class="font-medium">¿Qué sigue?</p>
                                <ul class="mt-2 list-disc list-inside space-y-1">
                                    <li>Revisaremos tu solicitud y los servicios requeridos</li>
                                    <li>Te contactaremos por ${form.querySelector('#contacto-preferencia')?.options[form.querySelector('#contacto-preferencia')?.selectedIndex]?.text || 'el medio que prefieras'}</li>
                                    <li>Recibirás una cotización detallada sin compromiso</li>
                                </ul>
                            </div>
                        </div>
                        <div class="mt-4">
                            <button type="button" onclick="location.reload()" class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                                Enviar otra cotización
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Anunciar éxito
        if (window.announce) {
            window.announce('Cotización enviada exitosamente. Te contactaremos pronto.');
        }

        // Limpiar formulario
        form.reset();

        // Scroll al mensaje de éxito
        statusElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Enfocar el botón de nueva cotización para accesibilidad
        setTimeout(() => {
            const newQuoteButton = statusElement.querySelector('button');
            if (newQuoteButton) {
                newQuoteButton.focus();
            }
        }, 500);
    }

    /**
     * Muestra error de envío mejorado
     */
    showSubmissionError(form, message) {
        const statusElement = document.getElementById('form-status');

        statusElement.innerHTML = `
            <div class="bg-red-50 border border-red-200 rounded-md p-4" role="alert" aria-live="assertive">
                <div class="flex">
                    <div class="flex-shrink-0">
                        <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                        </svg>
                    </div>
                    <div class="ml-3">
                        <h3 class="text-sm font-medium text-red-800">
                            Error al enviar la cotización
                        </h3>
                        <div class="mt-2 text-sm text-red-700">
                            <p>${message || 'Ha ocurrido un error al enviar tu cotización.'}</p>
                            <div class="mt-4">
                                <p class="font-medium">Puedes intentar:</p>
                                <ul class="mt-2 list-disc list-inside space-y-1">
                                    <li>Verificar tu conexión a internet</li>
                                    <li>Completar todos los campos requeridos</li>
                                    <li>Intentar nuevamente en unos minutos</li>
                                </ul>
                            </div>
                        </div>
                        <div class="mt-4 flex space-x-3">
                            <button type="button" onclick="document.getElementById('cotizacion-form').dispatchEvent(new Event('submit', { cancelable: true }))" class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                                Reintentar
                            </button>
                            <a href="tel:+52551234567" class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                                Llamar ahora
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Anunciar error
        if (window.announce) {
            window.announce('Error al enviar la cotización. Por favor, intenta nuevamente.');
        }

        // Scroll al mensaje de error
        statusElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Enfocar el primer botón para accesibilidad
        setTimeout(() => {
            const firstButton = statusElement.querySelector('button');
            if (firstButton) {
                firstButton.focus();
            }
        }, 500);
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.formManager = new FormManager();
});

// Exportar para uso en módulos
export default FormManager;