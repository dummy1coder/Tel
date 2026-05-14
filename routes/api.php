<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DoctorController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\AdminAuditLogController;
use Illuminate\Support\Facades\Route;


/* PUBLIC ROUTES */

// Authentication
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/doctors', [DoctorController::class, 'getDoctors']);


/* AUTHENTICATED ROUTES – SANCTUM PROTECTED*/

Route::middleware('auth:sanctum')->group(function () {


    Route::get('/user', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);


    /* PATIENT */

    Route::prefix('patient')->group(function () {

        // Profile
        Route::get('/profile', [PatientController::class, 'showProfile']);
        Route::put('/profile', [PatientController::class, 'updateProfile']);

        // Dashboard
        Route::get('/dashboard', [PatientController::class, 'dashboard']);

        // Appointments
        Route::post('/appointments', [AppointmentController::class, 'book']);
        Route::get('/appointments', [AppointmentController::class, 'myAppointments']);
        Route::post('/appointments/{id}/cancel', [AppointmentController::class, 'cancel']);
        Route::delete('/appointments/{id}', [AppointmentController::class, 'destroy']);


        // Messages (Patient Side)
        Route::get('/messages', [MessageController::class, 'patientInbox']);
        Route::get('/messages/conversation/{doctorId}', [MessageController::class, 'patientMessages']);
        Route::post('/messages/{doctorId}', [MessageController::class, 'sendFromPatient']);
        Route::post('/typing/{doctorId}', [MessageController::class, 'typingFromPatient']);
        Route::post('/messages/{doctorId}/read', [MessageController::class, 'markAsRead']);
        Route::delete('/messages/{message}', [MessageController::class, 'unsend']);

        
        Route::get('/doctors', [DoctorController::class, 'myDoctors']); 


        // Notifications
        Route::get('/patient/notifications', [PatientController::class, 'notifications']);

        //MedicalRecords
        Route::get('/medical-records', [PatientController::class, 'medicalRecords']);
    });


    /* ================= DOCTOR ================= */

    Route::prefix('doctor')->group(function () {

        // Profile
        Route::get('/profile', [DoctorController::class, 'show']);
        Route::put('/profile', [DoctorController::class, 'update']);

        // Patients & Appointments
        Route::get('/patients', [DoctorController::class, 'myPatients']);
        Route::get('/appointments', [AppointmentController::class, 'doctorAppointments']);
        Route::get('/patients/{id}/appointments', [DoctorController::class, 'patientAppointments']);
        Route::put('/appointments/{id}/{status}', [DoctorController::class, 'updateAppointmentStatus']);
        Route::get('/dashboard-stats', [DoctorController::class, 'dashboardStats']);
        Route::get('/doctors', [DoctorController::class, 'getDoctors']);

        // Messages (Doctor Side)
        Route::get('/messages', [MessageController::class, 'doctorInbox']);
        Route::get('/messages/conversation/{patientId}', [MessageController::class, 'doctorMessages']);
        Route::post('/messages/{patientId}', [MessageController::class, 'sendFromDoctor']);
        Route::post('/typing/{patientId}', [MessageController::class, 'typingFromDoctor']);
        Route::post('/messages/{patientId}/read', [MessageController::class, 'markAsRead']);
        Route::delete('/messages/{message}', [MessageController::class, 'unsend']);

        //MedicalRecords
         Route::get('medical-records/{patient}', [DoctorController::class, 'getMedicalRecords']);
         Route::post('medical-records/{patient}', [DoctorController::class, 'storeMedicalRecord']);
         Route::put('medical-records/{patient}/{record}', [DoctorController::class, 'updateMedicalRecord']);
         Route::delete('medical-records/{patient}/{record}', [DoctorController::class, 'deleteMedicalRecord']);
         Route::get('medical-records/{patient}', [DoctorController::class, 'getMedicalRecords']);
         Route::post('medical-records/{patient}', [DoctorController::class, 'storeMedicalRecord']);

    });


    /* ADMIN */

    Route::middleware(['role:admin|super-admin'])->group(function () {

        Route::get('/admin/dashboard', fn () =>
            response()->json(['message' => 'Welcome Admin'])
        );
        Route::get('/admin/dashboard-stats', [DashboardController::class, 'stats']);

        Route::post('/admin/create-admin', [AdminController::class, 'createAdmin']);

        // Doctor approvals
        Route::get('/admin/doctors', [AdminController::class, 'allDoctors']);
        Route::get('/admin/pending-doctors', [AdminController::class, 'pendingDoctors']);
        Route::post('/admin/approve-doctor/{doctorId}', [AdminController::class, 'approveDoctor']);
        Route::delete('/admin/reject-doctor/{doctorId}', [AdminController::class, 'rejectDoctor']);

        //Appointment
        Route::get('/admin/appointments', [AppointmentController::class, 'adminAppointments']);

        //Users
        Route::get('/admin/users', [AdminController::class, 'allUsers']);
        Route::post('/admin/users/{id}/status', [AdminController::class, 'toggleUserStatus']);Route::get('/admin/users', [AdminController::class, 'allUsers']);
        Route::post('/admin/users/{id}/status', [AdminController::class, 'toggleUserStatus']);
        Route::get('/admin/admins', [AdminController::class, 'allAdmins']);
        Route::post('/admin/create-admin', [AdminController::class, 'createAdmin']);

        //Settings
        Route::get('/admin/system-settings', [AdminController::class, 'getSystemSettings']);
        Route::post('/admin/system-settings', [AdminController::class, 'updateSystemSettings']);

        //Auditlogs
        Route::get('/admin/audit-logs', [AdminAuditLogController::class, 'index']);
    
    });

    //SuperAdmin
    Route::middleware(['role:super-admin'])->group(function () {
    Route::post('/admin/create-admin', [AdminController::class, 'createAdmin']);
    Route::get('/admin/admins', [AdminController::class, 'allAdmins']);
    Route::get('/admin/system-settings', [AdminController::class, 'getSystemSettings']);
    Route::post('/admin/system-settings', [AdminController::class, 'updateSystemSettings']);
});

});
