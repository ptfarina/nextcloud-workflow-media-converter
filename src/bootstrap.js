import { generateFilePath } from '@nextcloud/router'
import { APP_ID } from './utils.js'
import { translate, translatePlural } from '@nextcloud/l10n'

// CSP config for webpack dynamic chunk loading
// eslint-disable-next-line
__webpack_public_path__ = generateFilePath(APP_ID, '', 'js/');

// eslint-disable-next-line
__webpack_nonce__ = btoa(OC.requestToken ?? document.head.dataset.requesttoken ?? '')

window.t = window.t ?? translate
window.n = window.n ?? translatePlural

// Vue 2 compat: allow the upstream Vue 2 components to keep working on Vue 3
// until their templates/props are migrated to Vue 3 emit syntax.
if (window.Vue && window.Vue.config) {
	window.Vue.config.compilerOptions = {
		...window.Vue.config.compilerOptions,
		compatConfig: {
			MODE: 3,
			COMPILER_V_BIND_SYNC: true,
			COMPILER_V_ON_NATIVE: true,
			INSTANCE_EVENT_EMITTER: true,
		},
	}
}

export function mountVue(App, selector) {
	const element = document.querySelector(selector)
	if (!element) {
		return null
	}

	// Nextcloud 35 core loads Vue 3 globally; reuse it so settings and the
	// workflowengine UI share the same reactive runtime and component registry.
	const Vue = window.Vue
	const app = Vue.createApp(App)
	app.config.globalProperties.t = translate
	app.config.globalProperties.n = translatePlural
	app.config.globalProperties.OC = window.OC
	app.config.globalProperties.OCA = window.OCA
	app.mount(element)
	return app
}
