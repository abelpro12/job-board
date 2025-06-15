<?php
require_once '../models/Job.php';

class JobController {
    private $jobModel;

    public function __construct($db) {
        $this->jobModel = new Job($db);
    }

    public function getAllJobs() {
        try {
            $jobs = $this->jobModel->getActiveJobs();
            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $jobs]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function getJobsWithFilters() {
        try {
            $filters = [
                'search' => $_GET['search'] ?? '',
                'department' => $_GET['department'] ?? '',
                'type' => $_GET['type'] ?? ''
            ];
            
            $jobs = $this->jobModel->getJobsWithFilters($filters);
            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $jobs]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function getJob($id) {
        try {
            $job = $this->jobModel->getById($id);
            if ($job) {
                http_response_code(200);
                echo json_encode(['success' => true, 'data' => $job]);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Job not found']);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function createJob() {
        try {
            $data = json_decode(file_get_contents('php://input'), true);
            $id = $this->jobModel->create($data);
            http_response_code(201);
            echo json_encode(['success' => true, 'id' => $id]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function updateJob($id) {
        try {
            $data = json_decode(file_get_contents('php://input'), true);
            $this->jobModel->update($id, $data);
            http_response_code(200);
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function deleteJob($id) {
        try {
            $this->jobModel->delete($id);
            http_response_code(200);
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }
}
?>