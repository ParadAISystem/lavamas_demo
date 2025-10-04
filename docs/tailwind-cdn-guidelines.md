# Directrices para Tailwind CSS con CDN

## Problema Identificado

Las directivas `@apply` de Tailwind CSS **no funcionan** cuando se usa el CDN (`https://cdn.tailwindcss.com`) en etiquetas `<style>` inline dentro del HTML.

## Causa Raíz

El CDN de Tailwind solo procesa clases Tailwind en atributos `class` de los elementos HTML. No procesa directivas CSS como `@apply` en bloques `<style>` porque requiere un proceso de compilación que el CDN no proporciona.

## Soluciones Aprobadas

### 1. Usar CSS Nativo (Recomendado para este proyecto)

```css
/* EN LUGAR DE:
.form-error {
    @apply border-red-300 focus:border-red-500 focus:ring-red-500;
}
*/

/* USAR CSS NATIVO: */
.form-error {
    border: 1px solid #fca5a5;
    transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}
.form-error:focus {
    border-color: #ef4444;
    outline: none;
    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}
```

### 2. Clases Directas en HTML

```html
<!-- EN LUGAR DE CSS con @apply -->
<div class="form-error">...</div>

<!-- USAR CLASES TAILWIND DIRECTAS -->
<div class="border border-red-300 focus:border-red-500 focus:ring-red-500">...</div>
```

### 3. Archivo CSS Externo (Futuro)

Si se requiere usar `@apply` en el futuro, se necesitará:
- Configurar un build step con PostCSS
- Mover estilos a `assets/css/styles.css`
- Compilar antes de producción

## Estándares del Proyecto

Según las reglas del proyecto:
- **Opción por defecto**: CSS precompilado committeado al repo
- **Desarrollo**: Tailwind vía CDN está permitido
- **Producción**: Preferir hoja final depurada y committeada
- **Prohibido**: npm/pnpm/yarn sin aprobación explícita

## Buenas Prácticas

1. **Para estilos simples**: Usar clases Tailwind directamente en HTML
2. **Para estilos complejos**: Usar CSS nativo en etiquetas `<style>`
3. **Para componentes reutilizables**: Considerar CSS nativo con clases semánticas
4. **Para animaciones**: Usar CSS nativo con `prefers-reduced-motion`

## Ejemplos Correctos

### Validación de Formularios
```css
.error-message {
    margin-top: 0.5rem;
    font-size: 0.875rem;
    color: #dc2626;
    line-height: 1.25;
}
```

### Tabs Interactivos
```css
.tab-active {
    position: relative;
    background-color: #ffffff;
    color: #2563eb;
    border-bottom: 2px solid #2563eb;
    transition: color 0.15s ease-in-out, background-color 0.15s ease-in-out;
}
```

## Archivos Afectados

- ✅ `contacto.html` - Corregido
- ✅ `servicios.html` - Corregido
- ✅ `index.html` - Sin problemas (no usaba @apply)
- ✅ `ubicacion.html` - Sin problemas (no usaba @apply)

## Monitoreo

Al agregar nuevos estilos:
1. Verificar que no se usen directivas `@apply` en `<style>`
2. Probar en navegador para confirmar que los estilos se aplican
3. Revisar la consola de VSCode para errores CSS

## Referencia

- [Tailwind CDN Documentation](https://tailwindcss.com/docs/installation/using-cdn)
- [Project Rules](../.kilocode/rules/project_rules.md)