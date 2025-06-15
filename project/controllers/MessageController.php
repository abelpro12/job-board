<?php
require_once '../models/Message.php';

class MessageController {
    private $messageModel;

    public function __construct($db) {
        $this->messageModel = new Message($db);
    }

    public function sendMessage() {
        try {
            $data = json_decode(file_get_contents('php://input'), true);
            $id = $this->messageModel->create($data);
            http_response_code(201);
            echo json_encode(['success' => true, 'id' => $id]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function getMessages() {
        try {
            $filters = [
                'status' => $_GET['status'] ?? ''
            ];
            
            $messages = $this->messageModel->getMessagesWithFilters($filters);
            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $messages]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function markMessageAsRead($id) {
        try {
            $this->messageModel->markAsRead($id);
            http_response_code(200);
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function markMessageAsUnread($id) {
        try {
            $this->messageModel->markAsUnread($id);
            http_response_code(200);
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function deleteMessage($id) {
        try {
            $this->messageModel->delete($id);
            http_response_code(200);
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }
}
?>