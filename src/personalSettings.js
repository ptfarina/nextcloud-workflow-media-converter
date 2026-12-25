import { generateFilePath } from '@nextcloud/router'
import { mountVue } from './bootstrap.js'
import { APP_ID } from './utils.js'
import PersonalSettings from './views/PersonalSettings.vue'

// CSP config for webpack dynamic chunk loading
// eslint-disable-next-line
__webpack_public_path__ = generateFilePath(APP_ID, '', 'js/');

// eslint-disable-next-line
__webpack_nonce__ = btoa(OC.requestToken ?? document.head.dataset.requesttoken ?? '')

mountVue(PersonalSettings, '#workflow_media_converter-personalSettings')
