<?php
require_once '../models/Admin.php';
require_once '../models/Settings.php';

class AdminController {
    private $adminModel;
    private $settingsModel;

    public function __construct($db) {
        $this->adminModel = new Admin($db);
        $this->settingsModel = new Settings($db);
    }

    public function login() {
        try {
            $data = json_decode(file_get_contents('php://input'), true);
            $admin = $this->adminModel->authenticate($data['username'], $data['password']);

            if ($admin) {
                // Create session token (in a real app, use JWT or similar)
                $token = bin2hex(random_bytes(32));
                $expires = time() + (24 * 60 * 60); // 24 hours
                
                http_response_code(200);
                echo json_encode([
                    'success' => true,
                    'token' => $token,
                    'expires' => $expires,
                    'admin' => [
                        'id' => $admin['id'],
                        'username' => $admin['username'],
                        'full_name' => $admin['full_name'],
                        'email' => $admin['email'],
                        'role' => $admin['role']
                    ]
                ]);
            } else {
                http_response_code(401);
                echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function updateProfile() {
        try {
            $data = json_decode(file_get_contents('php://input'), true);
            $this->adminModel->updateProfile($data['id'], $data);
            http_response_code(200);
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function changePassword() {
        try {
            $data = json_decode(file_get_contents('php://input'), true);
            $this->adminModel->changePassword(
                $data['id'], 
                $data['current_password'], 
                $data['new_password']
            );
            http_response_code(200);
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function getSettings() {
        try {
            $settings = $this->settingsModel->getSettings();
            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $settings]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function updateSettings() {
        try {
            $data = json_decode(file_get_contents('php://input'), true);
            $this->settingsModel->updateSettings($data);
            http_response_code(200);
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }
}
?>