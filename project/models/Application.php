<?php
require_once 'BaseModel.php';

class Application extends BaseModel {
    public function __construct($db) {
        parent::__construct($db, 'applications');
    }

    public function create($data) {
        $applicationId = 'APP-' . time() . '-' . bin2hex(random_bytes(4));
        
        $query = "INSERT INTO {$this->table} (
            application_id, job_id, first_name, last_name, email, phone, address,
            experience, availability, resume_path, cover_letter_path, additional_info, status
        ) VALUES (
            :application_id, :job_id, :first_name, :last_name, :email, :phone, :address,
            :experience, :availability, :resume_path, :cover_letter_path, :additional_info, :status
        )";
        
        $params = [
            'application_id' => $applicationId,
            'job_id' => $data['job_id'],
            'first_name' => $data['first_name'],
            'last_name' => $data['last_name'],
            'email' => $data['email'],
            'phone' => $data['phone'],
            'address' => $data['address'],
            'experience' => $data['experience'],
            'availability' => $data['availability'],
            'resume_path' => $data['resume_path'],
            'cover_letter_path' => $data['cover_letter_path'] ?? null,
            'additional_info' => $data['additional_info'] ?? null,
            'status' => 'new'
        ];

        $this->executeQuery($query, $params);
        return $applicationId;
    }

    public function updateStatus($id, $status) {
        $query = "UPDATE {$this->table} SET status = :status WHERE id = :id";
        $this->executeQuery($query, ['id' => $id, 'status' => $status]);
        return true;
    }

    public function getByApplicationId($applicationId) {
        $query = "SELECT a.*, j.title as job_title, j.department as job_department 
                  FROM {$this->table} a
                  JOIN jobs j ON a.job_id = j.id
                  WHERE a.application_id = :application_id";
        $stmt = $this->executeQuery($query, ['application_id' => $applicationId]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function getApplicationsWithFilters($filters) {
        $query = "SELECT a.*, j.title as job_title 
                  FROM {$this->table} a
                  JOIN jobs j ON a.job_id = j.id
                  WHERE 1=1";
        $params = [];
        
        if (!empty($filters['status'])) {
            $query .= " AND a.status = :status";
            $params['status'] = $filters['status'];
        }
        
        if (!empty($filters['search'])) {
            $query .= " AND (a.first_name LIKE :search OR a.last_name LIKE :search OR a.email LIKE :search OR j.title LIKE :search)";
            $params['search'] = "%{$filters['search']}%";
        }
        
        $stmt = $this->executeQuery($query, $params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getRecentApplications($limit = 5) {
        $query = "SELECT a.*, j.title as job_title 
                  FROM {$this->table} a
                  JOIN jobs j ON a.job_id = j.id
                  ORDER BY a.submission_date DESC
                  LIMIT :limit";
        $stmt = $this->executeQuery($query, ['limit' => $limit]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getStats() {
        $query = "SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) as pending,
                    SUM(CASE WHEN submission_date >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) as new_this_week
                  FROM {$this->table}";
        $stmt = $this->executeQuery($query);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
}
?>