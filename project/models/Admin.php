<?php
require_once 'BaseModel.php';

class Admin extends BaseModel {
    public function __construct($db) {
        parent::__construct($db, 'admins');
    }

    public function authenticate($username, $password) {
        $query = "SELECT * FROM {$this->table} WHERE username = :username";
        $stmt = $this->executeQuery($query, ['username' => $username]);
        $admin = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($admin && password_verify($password, $admin['password_hash'])) {
            return $admin;
        }

        return false;
    }

    public function updateProfile($id, $data) {
        $query = "UPDATE {$this->table} SET 
            full_name = :full_name,
            email = :email
        WHERE id = :id";
        
        $this->executeQuery($query, [
            'id' => $id,
            'full_name' => $data['full_name'],
            'email' => $data['email']
        ]);
        
        return true;
    }

    public function changePassword($id, $currentPassword, $newPassword) {
        $query = "SELECT password_hash FROM {$this->table} WHERE id = :id";
        $stmt = $this->executeQuery($query, ['id' => $id]);
        $admin = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$admin || !password_verify($currentPassword, $admin['password_hash'])) {
            throw new Exception("Current password is incorrect");
        }

        $updateQuery = "UPDATE {$this->table} SET password_hash = :password_hash WHERE id = :id";
        $this->executeQuery($updateQuery, [
            'id' => $id,
            'password_hash' => password_hash($newPassword, PASSWORD_DEFAULT)
        ]);
        
        return true;
    }
}
?>