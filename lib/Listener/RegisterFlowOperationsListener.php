<?php

namespace OCA\WorkflowMediaConverter\Listener;

use OCA\WorkflowMediaConverter\AppInfo\Application;
use OCA\WorkflowMediaConverter\Check\PathName;
use OCA\WorkflowMediaConverter\Operation\ConvertMediaOperation;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\Util;
use OCP\WorkflowEngine\Events\RegisterChecksEvent;
use OCP\WorkflowEngine\Events\RegisterOperationsEvent;
use Psr\Container\ContainerInterface;
use Psr\Log\LoggerInterface;

class RegisterFlowOperationsListener implements IEventListener {
	public function __construct(
		private ContainerInterface $container,
		private LoggerInterface $logger,
	) {
	}

	public function handle(Event $event): void {
		if ($event instanceof RegisterOperationsEvent) {
			$event->registerOperation($this->container->get(ConvertMediaOperation::class));
			$this->logger->info('Registering workflow operations for ' . Application::APP_ID);
			Util::addScript(Application::APP_ID, Application::APP_ID . '-operator');
		} elseif ($event instanceof RegisterChecksEvent) {
			$event->registerCheck($this->container->get(PathName::class));
			$this->logger->info('Registering workflow checks for ' . Application::APP_ID);
		}
	}
}
