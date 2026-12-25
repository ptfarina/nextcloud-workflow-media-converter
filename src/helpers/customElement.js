import wrap from '@vue/web-component-wrapper'

/**
 * Wrap a Vue component as a custom element for the Nextcloud 35 workflowengine.
 * Mirrors core/apps/workflowengine/src/helpers/window.js: Vue 2's web component
 * wrapper does not support disabling shadow DOM, so attachShadow/shadowRoot are
 * patched to return the host element (the workflowengine styles the form).
 *
 * @param {object} VueComponent the component to wrap
 * @param {string} customElementId unique element id, prefixed with oca-
 * @return {string} the registered element id
 */
export function registerCustomElement(VueComponent, customElementId) {
	const WrappedComponent = wrap(window.Vue, VueComponent)
	if (customElements.get(customElementId)) {
		return customElementId
	}
	customElements.define(customElementId, WrappedComponent)

	Object.defineProperty(WrappedComponent.prototype, 'attachShadow', {
		value() {
			return this
		},
	})
	Object.defineProperty(WrappedComponent.prototype, 'shadowRoot', {
		get() {
			return this
		},
	})

	return customElementId
}
