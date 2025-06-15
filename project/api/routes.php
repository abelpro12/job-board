<?php
require_once 'config/database.php';
require_once 'controllers/JobController.php';
require_once 'controllers/ApplicationController.php';
require_once 'controllers/AdminController.php';
require_once 'controllers/MessageController.php';

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

$db = (new Database())->connect();
$requestMethod = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$pathParts = explode('/', trim($path, '/'));

// API endpoints
if ($pathParts[0] === 'api') {
    $resource = $pathParts[1] ?? '';
    $id = $pathParts[2] ?? '';

    switch ($resource) {
        case 'jobs':
            $controller = new JobController($db);
            if ($requestMethod === 'GET' && empty($id)) {
                if (isset($_GET['search']) || isset($_GET['department']) || isset($_GET['type'])) {
                    $controller->getJobsWithFilters();
                } else {
                    $controller->getAllJobs();
                }
            } elseif ($requestMethod === 'GET' && !empty($id)) {
                $controller->getJob($id);
            } elseif ($requestMethod === 'POST' && empty($id)) {
                $controller->createJob();
            } elseif ($requestMethod === 'PUT' && !empty($id)) {
                $controller->updateJob($id);
            } elseif ($requestMethod === 'DELETE' && !empty($id)) {
                $controller->deleteJob($id);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Endpoint not found']);
            }
            break;

        case 'applications':
            $controller = new ApplicationController($db);
            if ($requestMethod === 'POST' && empty($id)) {
                $controller->submitApplication();
            } elseif ($requestMethod === 'GET' && empty($id)) {
                if (isset($_GET['recent'])) {
                    $controller->getRecentApplications();
                } elseif (isset($_GET['stats'])) {
                    $controller->getStats();
                } else {
                    $controller->getApplications();
                }
            } elseif ($requestMethod === 'GET' && !empty($id)) {
                $controller->getApplication($id);
            } elseif ($requestMethod === 'PUT' && !empty($id)) {
                $controller->updateApplicationStatus($id);
            } elseif ($requestMethod === 'DELETE' && !empty($id)) {
                $controller->deleteApplication($id);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Endpoint not found']);
            }
            break;

        case 'admin':
            $controller = new AdminController($db);
            if ($requestMethod === 'POST' && $id === 'login') {
                $controller->login();
            } elseif ($requestMethod === 'PUT' && $id === 'profile') {
                $controller->updateProfile();
            } elseif ($requestMethod === 'PUT' && $id === 'password') {
                $controller->changePassword();
            } elseif ($requestMethod === 'GET' && $id === 'settings') {
                $controller->getSettings();
            } elseif ($requestMethod === 'PUT' && $id === 'settings') {
                $controller->updateSettings();
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Endpoint not found']);
            }
            break;

        case 'messages':
            $controller = new MessageController($db);
            if ($requestMethod === 'POST' && empty($id)) {
                $controller->sendMessage();
            } elseif ($requestMethod === 'GET' && empty($id)) {
                $controller->getMessages();
            } elseif ($requestMethod === 'PUT' && $id === 'read') {
                $controller->markMessageAsRead($pathParts[3] ?? '');
            } elseif ($requestMethod === 'PUT' && $id === 'unread') {
                $controller->markMessageAsUnread($pathParts[3] ?? '');
            } elseif ($requestMethod === 'DELETE' && !empty($id)) {
                $controller->deleteMessage($id);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Endpoint not found']);
            }
            break;

        default:
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Resource not found']);
            break;
    }
} else {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Not found']);
}
?>