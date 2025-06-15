<?php
require_once 'BaseModel.php';

class Job extends BaseModel {
    public function __construct($db) {
        parent::__construct($db, 'jobs');
    }

    public function create($data) {
        $query = "INSERT INTO {$this->table} (
            title, department, type, location, description, 
            requirements, salary_range, posted_date, application_deadline, status
        ) VALUES (
            :title, :department, :type, :location, :description, 
            :requirements, :salary_range, :posted_date, :application_deadline, :status
        )";
        
        $params = [
            'title' => $data['title'],
            'department' => $data['department'],
            'type' => $data['type'],
            'location' => $data['location'],
            'description' => $data['description'],
            'requirements' => $data['requirements'],
            'salary_range' => $data['salary_range'] ?? null,
            'posted_date' => $data['posted_date'] ?? date('Y-m-d'),
            'application_deadline' => $data['application_deadline'] ?? null,
            'status' => $data['status'] ?? 'Open'
        ];

        $this->executeQuery($query, $params);
        return $this->db->lastInsertId();
    }

    public function update($id, $data) {
        $query = "UPDATE {$this->table} SET 
            title = :title,
            department = :department,
            type = :type,
            location = :location,
            description = :description,
            requirements = :requirements,
            salary_range = :salary_range,
            posted_date = :posted_date,
            application_deadline = :application_deadline,
            status = :status
        WHERE id = :id";
        
        $params = [
            'id' => $id,
            'title' => $data['title'],
            'department' => $data['department'],
            'type' => $data['type'],
            'location' => $data['location'],
            'description' => $data['description'],
            'requirements' => $data['requirements'],
            'salary_range' => $data['salary_range'] ?? null,
            'posted_date' => $data['posted_date'] ?? date('Y-m-d'),
            'application_deadline' => $data['application_deadline'] ?? null,
            'status' => $data['status'] ?? 'Open'
        ];

        $this->executeQuery($query, $params);
        return true;
    }

    public function getActiveJobs() {
        $query = "SELECT * FROM {$this->table} WHERE status = 'Open'";
        $stmt = $this->executeQuery($query);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getJobsWithFilters($filters) {
        $query = "SELECT * FROM {$this->table} WHERE 1=1";
        $params = [];
        
        if (!empty($filters['search'])) {
            $query .= " AND (title LIKE :search OR description LIKE :search OR requirements LIKE :search)";
            $params['search'] = "%{$filters['search']}%";
        }
        
        if (!empty($filters['department'])) {
            $query .= " AND department = :department";
            $params['department'] = $filters['department'];
        }
        
        if (!empty($filters['type'])) {
            $query .= " AND type = :type";
            $params['type'] = $filters['type'];
        }
        
        $query .= " AND status = 'Open'";
        
        $stmt = $this->executeQuery($query, $params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
?>