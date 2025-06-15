<?php
require_once '../models/Application.php';
require_once '../models/Job.php';

class ApplicationController {
    private $applicationModel;
    private $jobModel;

    public function __construct($db) {
        $this->applicationModel = new Application($db);
        $this->jobModel = new Job($db);
    }

    public function submitApplication() {
        try {
            // Handle file uploads
            $resumePath = $this->uploadFile('resume');
            $coverLetterPath = isset($_FILES['cover_letter']) ? $this->uploadFile('cover_letter') : null;

            $data = [
                'job_id' => $_POST['job_id'],
                'first_name' => $_POST['first_name'],
                'last_name' => $_POST['last_name'],
                'email' => $_POST['email'],
                'phone' => $_POST['phone'],
                'address' => $_POST['address'],
                'experience' => $_POST['experience'],
                'availability' => $_POST['availability'],
                'resume_path' => $resumePath,
                'cover_letter_path' => $coverLetterPath,
                'additional_info' => $_POST['additional_info'] ?? null
            ];

            $applicationId = $this->applicationModel->create($data);
            
            http_response_code(201);
            echo json_encode([
                'success' => true, 
                'application_id' => $applicationId,
                'job_title' => $this->getJobTitle($data['job_id'])
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    private function uploadFile($fieldName) {
        if (!isset($_FILES[$fieldName]) || $_FILES[$fieldName]['error'] !== UPLOAD_ERR_OK) {
            throw new Exception("File upload error for {$fieldName}");
        }

        $file = $_FILES[$fieldName];
        $maxSize = 5 * 1024 * 1024; // 5MB
        $allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

        if ($file['size'] > $maxSize) {
            throw new Exception("File size exceeds 5MB limit");
        }

        if (!in_array($file['type'], $allowedTypes)) {
            throw new Exception("Invalid file type. Only PDF, DOC, and DOCX are allowed");
        }

        $uploadDir = '../uploads/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = uniqid() . '.' . $extension;
        $destination = $uploadDir . $filename;

        if (!move_uploaded_file($file['tmp_name'], $destination)) {
            throw new Exception("Failed to move uploaded file");
        }

        return $filename;
    }

    private function getJobTitle($jobId) {
        $job = $this->jobModel->getById($jobId);
        return $job ? $job['title'] : 'Unknown Position';
    }

    public function getApplications() {
        try {
            $filters = [
                'status' => $_GET['status'] ?? '',
                'search' => $_GET['search'] ?? ''
            ];
            
            $applications = $this->applicationModel->getApplicationsWithFilters($filters);
            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $applications]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function getApplication($id) {
        try {
            $application = $this->applicationModel->getByApplicationId($id);
            if ($application) {
                http_response_code(200);
                echo json_encode(['success' => true, 'data' => $application]);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Application not found']);
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function getRecentApplications() {
        try {
            $applications = $this->applicationModel->getRecentApplications(5);
            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $applications]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function getStats() {
        try {
            $stats = $this->applicationModel->getStats();
            http_response_code(200);
            echo json_encode(['success' => true, 'data' => $stats]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function updateApplicationStatus($id) {
        try {
            $data = json_decode(file_get_contents('php://input'), true);
            $this->applicationModel->updateStatus($id, $data['status']);
            http_response_code(200);
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }

    public function deleteApplication($id) {
        try {
            $this->applicationModel->delete($id);
            http_response_code(200);
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
    }
}
?>