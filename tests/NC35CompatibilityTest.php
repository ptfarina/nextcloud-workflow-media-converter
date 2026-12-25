<?php

declare(strict_types=1);

namespace OCA\WorkflowMediaConverter\Tests;

use OCA\WorkflowMediaConverter\Operation\ConvertMediaOperation;
use OCP\WorkflowEngine\IManager;
use PHPUnit\Framework\TestCase;

/**
 * Regression tests for the Nextcloud 35 OCP contract.
 * Runs standalone against nextcloud/ocp v35 stubs (no Nextcloud server install required).
 */
class NC35CompatibilityTest extends TestCase {
	public function testInfoXmlDeclaresNextcloud35(): void {
		$xml = simplexml_load_file(__DIR__ . '/../appinfo/info.xml');
		$this->assertNotFalse($xml);
		$this->assertSame('35', (string)$xml->dependencies->nextcloud['max-version']);
		$this->assertSame('32', (string)$xml->dependencies->nextcloud['min-version']);
	}

	public function testListenerRegisteredForBothWorkflowEvents(): void {
		$source = file_get_contents(__DIR__ . '/../lib/AppInfo/Application.php');
		$this->assertIsString($source);
		$this->assertStringContainsString('RegisterOperationsEvent::class', $source);
		$this->assertStringContainsString('RegisterChecksEvent::class', $source);
	}

	public function testListenerUsesEventRegistrationApi(): void {
		$source = file_get_contents(__DIR__ . '/../lib/Listener/RegisterFlowOperationsListener.php');
		$this->assertIsString($source);
		$this->assertStringContainsString('registerOperation(', $source);
		$this->assertStringContainsString('registerCheck(', $source);
		$this->assertStringNotContainsString('OCA\\WorkflowEngine\\Manager', $source);
	}

	public function testOperationImplementsIspecificOperation(): void {
		$this->assertTrue(is_subclass_of(ConvertMediaOperation::class, \OCP\WorkflowEngine\ISpecificOperation::class));
		$this->assertTrue(defined(IManager::class . '::SCOPE_ADMIN'));
	}

	public function testCheckImplementsIfileCheck(): void {
		// AbstractStringCheck lives in the workflowengine app, not in OCP stubs.
		// Verify the class declaration directly instead of autoloading its parent.
		$source = file_get_contents(__DIR__ . '/../lib/Check/PathName.php');
		$this->assertIsString($source);
		$this->assertStringContainsString('extends AbstractStringCheck implements IFileCheck', $source);
		$this->assertStringContainsString('#[\Override]', $source);
		$this->assertTrue(interface_exists(\OCP\WorkflowEngine\IFileCheck::class));
	}

	public function testFrontendUsesVue3AndElementPlugin(): void {
		$operator = file_get_contents(__DIR__ . '/../src/operator.js');
		$this->assertIsString($operator);
		$this->assertStringContainsString('element,', $operator);
		$this->assertStringContainsString('update:model-value', file_get_contents(__DIR__ . '/../src/components/ConvertMediaOperation.vue'));
		$this->assertStringNotContainsString('dist/Components/', file_get_contents(__DIR__ . '/../src/views/AdminSettings.vue'));
	}
}
