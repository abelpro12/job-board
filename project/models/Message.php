<?php
require_once 'BaseModel.php';

class Message extends BaseModel {
    public function __construct($db) {
        parent::__construct($db, 'messages');
    }

    public function create($data) {
        $query = "INSERT INTO {$this->table} (
            sender_name, sender_email, subject, message, status
        ) VALUES (
            :sender_name, :sender_email, :subject, :message, :status
        )";
        
        $params = [
            'sender_name' => $data['sender_name'],
            'sender_email' => $data['sender_email'],
            'subject' => $data['subject'],
            'message' => $data['message'],
            'status' => 'unread'
        ];

        $this->executeQuery($query, $params);
        return $this->db->lastInsertId();
    }

    public function getMessagesWithFilters($filters) {
        $query = "SELECT * FROM {$this->table} WHERE 1=1";
        $params = [];
        
        if (!empty($filters['status'])) {
            $query .= " AND status = :status";
            $params['status'] = $filters['status'];
        }
        
        $query .= " ORDER BY created_at DESC";
        
        $stmt = $this->executeQuery($query, $params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function markAsRead($id) {
        $query = "UPDATE {$this->table} SET status = 'read' WHERE id = :id";
        $this->executeQuery($query, ['id' => $id]);
        return true;
    }

    public function markAsUnread($id) {
        $query = "UPDATE {$this->table} SET status = 'unread' WHERE id = :id";
        $this->executeQuery($query, ['id' => $id]);
        return true;
    }
}
?>