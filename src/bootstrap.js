import { createApp, h } from 'vue'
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

export function mountVue(App, selector) {
	const element = document.querySelector(selector)
	if (!element) {
		return null
	}

	const app = createApp(App)
	app.config.globalProperties.t = translate
	app.config.globalProperties.n = translatePlural
	app.config.globalProperties.OC = window.OC
	app.config.globalProperties.OCA = window.OCA
	app.mount(element)
	return app
}

// Keep h available for callers that build vnodes in this bundle.
export { h }
