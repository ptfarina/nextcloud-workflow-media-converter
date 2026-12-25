import { generateFilePath } from '@nextcloud/router'
import ConvertMediaOperation from './components/ConvertMediaOperation.vue'
import { registerCustomElement } from './helpers/customElement.js'
import { stringValidator } from './helpers/validators.js'
import { APP_ID } from './utils.js'

// CSP config for webpack dynamic chunk loading
// eslint-disable-next-line
__webpack_nonce__ = btoa(OC.requestToken ?? document.head.dataset.requesttoken ?? '')

// CSP config for webpack dynamic chunk loading
// eslint-disable-next-line
__webpack_public_path__ = generateFilePath(APP_ID, '', 'js/');

const DEFAULT_OPERATION_STATE = {
	outputExtension: null,
	additionalInputConversionFlags: '',
	additionalOutputConversionFlags: '',
	postConversionSourceRule: 'keep',
	postConversionSourceRuleMoveFolder: null,
	postConversionOutputRule: 'keep',
	postConversionOutputRuleMoveFolder: null,
	postConversionOutputConflictRule: 'preserve',
	postConversionOutputConflictRuleMoveFolder: null,
	postConversionTimestampRule: 'conversionTime',
}

if (OCA.WorkflowEngine) {
	OCA.WorkflowEngine.registerCheck({
		class: 'OCA\\WorkflowMediaConverter\\Check\\PathName',
		name: t('workflowengine', 'Path name'),
		operators: () => {
			return [
				{ operator: 'matches', name: t('workflowengine', 'matches') },
				{ operator: '!matches', name: t('workflowengine', 'does not match') },
				{ operator: 'is', name: t('workflowengine', 'is') },
				{ operator: '!is', name: t('workflowengine', 'is not') },
			]
		},
		placeholder: (check) => {
			if (check.operator === 'matches' || check.operator === '!matches') {
				return '/^dummy-.+$/i'
			}
			return 'Documents/Files'
		},
		validate: stringValidator,
	});

	// Nextcloud 35 workflowengine renders `element` custom elements with
	// model-value / update:model-value (legacy `options` Vue 2 prop is
	// deprecated for removal in 03/2028).
	const element = registerCustomElement(
		ConvertMediaOperation,
		'oca-workflow_media_converter-operation-convert_media',
	)

	OCA.WorkflowEngine.registerOperator({
		id: 'OCA\\WorkflowMediaConverter\\Operation\\ConvertMediaOperation',
		operation: JSON.stringify(DEFAULT_OPERATION_STATE),
		element,
		color: '#5cb85c',
	})
}
