<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class DoctorController extends Controller
{
    /**
     * Show the authenticated doctor's profile
     */
    public function show(Request $request)
    {
        $doctor = $request->user();

        return response()->json([
            'doctor' => $doctor->only('id', 'full_name', 'email', 'specialization', 'is_approved'),
            'user' => $doctor->only('id', 'full_name', 'email', 'is_approved')
        ]);
    }

    public function dashboardStats(Request $request)
{
    $doctor = $request->user();

    $appointmentsCount = $doctor->doctorAppointments()->count();
    $todaysAppointments = $doctor->doctorAppointments()
        ->whereDate('appointment_date', now()->toDateString())
        ->count();
    $pendingAppointments = $doctor->doctorAppointments()->where('status', 'pending')->count();
    $cancelledAppointments = $doctor->doctorAppointments()->where('status', 'cancelled')->count();

    $patientsCount = User::whereHas('patientAppointments', function ($query) use ($doctor) {
    $query->where('doctor_id', $doctor->id);
})
->where('role', 'patient')
->distinct()
->count();

$newPatients = User::whereHas('patientAppointments', function ($query) use ($doctor) {
    $query->where('doctor_id', $doctor->id);
})
->where('role', 'patient')
->where('created_at', '>=', now()->subDays(7))
->distinct()
->count();

    $unreadMessages = $doctor->receivedMessages()->where('is_read', false)->count();
    $unreadNotifications = $doctor->customNotifications()->where('read_at', null)->count();

    return response()->json([
        'myPatients' => $patientsCount,
        'newPatients' => $newPatients,
        'unreadMessages' => $unreadMessages,
        'unreadNotifications' => $unreadNotifications,
        'pendingAppointments' => $pendingAppointments,
        'cancelledAppointments' => $cancelledAppointments,
        'todaysAppointments' => $todaysAppointments,
    ]);
}

    /**
     * Update doctor's profile
     */
    public function update(Request $request)
    {
        $doctor = $request->user();

        $validator = Validator::make($request->all(), [
            'full_name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $doctor->id,
            'specialization' => 'sometimes|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $doctor->update($validator->validated());

        return response()->json([
            'message' => 'Profile updated successfully',
            'doctor' => $doctor->only('id', 'full_name', 'email', 'specialization')
        ]);
    }

    /**
     * List all patients assigned to a doctor
     */
    public function myPatients(Request $request)
{
    $doctor = $request->user();

    $patients = User::whereHas('patientAppointments', function ($query) use ($doctor) {
        $query->where('doctor_id', $doctor->id);
    })
    ->where('role', 'patient')
    ->select('id', 'full_name', 'email', 'created_at')
    ->distinct()
    ->get();

    return response()->json($patients);
}


    public function appointments(Request $request)
{
    return response()->json([
        'logged_user_id' => $request->user()->id,
        'logged_user_role' => $request->user()->role,
    ]);
}

    // Update appointment status
public function updateAppointmentStatus(Request $request, $id, $status)
{
    $doctor = $request->user();

    // Validate doctor role
    if ($doctor->role !== 'doctor') {
        return response()->json(['error' => 'Unauthorized'], 403);
    }

    // Validate status
    $allowedStatuses = ['pending', 'approved', 'completed', 'cancelled'];
    if (!in_array($status, $allowedStatuses)) {
        return response()->json(['error' => 'Invalid status'], 422);
    }

    // Find appointment
    $appointment = Appointment::where('id', $id)
        ->where('doctor_id', $doctor->id)
        ->first();

    if (!$appointment) {
        return response()->json(['error' => 'Appointment not found'], 404);
    }

    $appointment->status = $status;
    $appointment->save();

    return response()->json([
        'message' => 'Appointment status updated',
        'appointment' => $appointment
    ]);
}


    public function patientProfile($id)
{
    $patient = User::where('id', $id)
        ->where('role', 'patient')
        ->firstOrFail();

    return response()->json([
        'patient' => $patient
    ]);
}

public function patientAppointments(Request $request, $id)
{
    $doctor = $request->user();

    $appointments = Appointment::where('patient_id', $id)
        ->where('doctor_id', $doctor->id) 
        ->get();

    return response()->json([
        'appointments' => $appointments
    ]);
}


public function changePassword(Request $request)
{
    $request->validate([
        'current_password' => 'required',
        'new_password' => 'required|min:6|confirmed',
    ]);

    $doctor = $request->user();

    if (!\Hash::check($request->current_password, $doctor->password)) {
        return response()->json(['error' => 'Current password is incorrect'], 422);
    }

    $doctor->password = \Hash::make($request->new_password);
    $doctor->save();

    return response()->json(['message' => 'Password updated successfully']);
}

public function allDoctors() {
    try {
        $doctors = User::where('role', 'doctor')
                       ->select('id', 'full_name', 'email')
                       ->get();
        return response()->json($doctors);
    } catch (\Exception $e) {
        return response()->json([
            'error' => 'Something went wrong',
            'message' => $e->getMessage()
        ], 500);
    }
}

public function myDoctors(Request $request)
{
    $user = $request->user();

    if ($user->role !== 'patient') {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    $doctors = User::whereHas('doctorAppointments', function ($query) use ($user) {
        $query->where('patient_id', $user->id)
              ->whereIn('status', ['approved', 'completed']);
    })
    ->where('role', 'doctor')
    ->select('id', 'full_name', 'email', 'specialization')
    ->distinct()
    ->get();

    return response()->json(['doctors' => $doctors]);
}

public function getDoctors()
{
    $doctors = User::where('role', 'doctor')
        ->where('is_approved', 1)  
        ->select('id', 'full_name', 'specialization')
        ->get();

    return response()->json($doctors);
}

public function storeMedicalRecord(Request $request, User $patient)
{
    $request->validate([
        'type' => 'required|string',
        'diagnosis' => 'nullable|string',
        'medications' => 'nullable|string',
        'notes' => 'nullable|string',
        'files.*' => 'nullable|file|max:10240', 
    ]);

    $record = $patient->medicalRecords()->create([
        'type' => $request->type,
        'diagnosis' => $request->diagnosis,
        'medications' => $request->medications,
        'notes' => $request->notes,
        'doctor_id' => auth()->id(),
    ]);

    if ($request->hasFile('files')) {
        foreach ($request->file('files') as $file) {
            $path = $file->store('medical_records', 'public');
            $record->files()->create([
                'name' => $file->getClientOriginalName(),
                'url' => asset("storage/$path"),
            ]);
        }
    }

    return response()->json(['record' => $record], 201);
}

public function getMedicalRecords(User $patient)
{
    $records = $patient->medicalRecords()
        ->with(['doctor', 'files'])
        ->latest()
        ->get();

    return response()->json($records);
}

}
