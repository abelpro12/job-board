<?php
require_once 'BaseModel.php';

class Settings extends BaseModel {
    public function __construct($db) {
        parent::__construct($db, 'settings');
    }

    public function getSettings() {
        $query = "SELECT * FROM {$this->table} LIMIT 1";
        $stmt = $this->executeQuery($query);
        $settings = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Return default settings if none exist
        return $settings ?: [
            'dark_mode' => false,
            'maintenance_mode' => false,
            'email_notifications' => true
        ];
    }

    public function updateSettings($data) {
        $current = $this->getSettings();
        
        if ($current) {
            $query = "UPDATE {$this->table} SET 
                dark_mode = :dark_mode,
                maintenance_mode = :maintenance_mode,
                email_notifications = :email_notifications
            WHERE id = :id";
            
            $params = [
                'id' => $current['id'],
                'dark_mode' => $data['dark_mode'] ?? $current['dark_mode'],
                'maintenance_mode' => $data['maintenance_mode'] ?? $current['maintenance_mode'],
                'email_notifications' => $data['email_notifications'] ?? $current['email_notifications']
            ];
            
            $this->executeQuery($query, $params);
        } else {
            $query = "INSERT INTO {$this->table} (
                dark_mode, maintenance_mode, email_notifications
            ) VALUES (
                :dark_mode, :maintenance_mode, :email_notifications
            )";
            
            $params = [
                'dark_mode' => $data['dark_mode'] ?? false,
                'maintenance_mode' => $data['maintenance_mode'] ?? false,
                'email_notifications' => $data['email_notifications'] ?? true
            ];
            
            $this->executeQuery($query, $params);
        }
        
        return true;
    }
}
?>