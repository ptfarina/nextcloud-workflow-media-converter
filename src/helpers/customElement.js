import { createApp, h } from 'vue'

/**
 * Register a Vue 3 component as a custom element for the Nextcloud 35
 * workflowengine, exposing model-value / update:model-value as required by
 * OperatorPlugin.element.
 *
 * @param {object} VueComponent the component to wrap
 * @param {string} customElementId unique element id, prefixed with oca-
 * @return {string} the registered element id
 */
export function registerCustomElement(VueComponent, customElementId) {
	if (customElements.get(customElementId)) {
		return customElementId
	}

	const Wrapped = class extends HTMLElement {
		constructor() {
			super()
			this._modelValue = this.getAttribute('model-value')
			this._app = null
		}

		static get observedAttributes() {
			return ['model-value']
		}

		attributeChangedCallback(name, _oldValue, newValue) {
			if (name === 'model-value' && this._app) {
				this._modelValue = newValue
				this._update()
			}
		}

		get modelValue() {
			return this._modelValue
		}

		set modelValue(value) {
			this._modelValue = value
			this._update()
		}

		connectedCallback() {
			if (this._app) {
				return
			}
			this._app = createApp({
				render: () => h(VueComponent, {
					modelValue: this._modelValue,
					'onUpdate:modelValue': (value) => {
						this._modelValue = value
						this.dispatchEvent(new CustomEvent('update:model-value', {
							detail: value,
							bubbles: true,
						}))
					},
				}),
			})
			this._app.config.globalProperties.t = window.t
			this._app.config.globalProperties.n = window.n
			this._app.config.globalProperties.OC = window.OC
			this._app.config.globalProperties.OCA = window.OCA
			this._app.mount(this)
		}

		disconnectedCallback() {
			if (this._app) {
				this._app.unmount()
				this._app = null
			}
		}

		_update() {
			if (this._app) {
				this._app._instance?.update()
			}
		}
	}

	customElements.define(customElementId, Wrapped)
	return customElementId
}

