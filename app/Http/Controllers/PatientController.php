<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Models\User; 
use App\Models\Appointment;

class PatientController extends Controller
{
    // Update or create patient profile
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'patient') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'dob' => 'nullable|date',
            'gender' => 'nullable|string|max:10',
            'blood_type' => 'nullable|string|max:5',
            'medical_history' => 'nullable|string|max:500',
            'address' => 'nullable|string|max:255',
            'emergency_contact_name' => 'nullable|string|max:255',
            'emergency_contact_phone' => 'nullable|string|max:20',
            // 'profile_image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        $patient = Patient::firstOrNew(['user_id' => $user->id]);

        // if ($request->hasFile('profile_image')) {
        //     // Delete old image
        //     if ($patient->profile_image && Storage::disk('public')->exists($patient->profile_image)) {
        //         Storage::disk('public')->delete($patient->profile_image);
        //     }

        //     $path = $request->file('profile_image')->store('patient_profiles', 'public');
        //     $validated['profile_image'] = $path;
        // }

        $patient->fill($validated);
        $patient->user_id = $user->id;
        $patient->save();

        return response()->json([
            'message' => 'Profile updated successfully',
            'patient' => $patient->load('user'),
        ]);
    }

    public function medicalRecords(Request $request)
{
    $patient = $request->user();

    $records = $patient->medicalRecords()
        ->with([
            'doctor:id,full_name',
            'files:id,medical_record_id,name,url'
        ])
        ->latest()
        ->get()
        ->map(function ($record) {
            return [
                'id' => $record->id,
                'type' => $record->type,
                'diagnosis' => $record->diagnosis,
                'medications' => $record->medications,
                'notes' => $record->notes,
                'created_at' => $record->created_at,
                'date' => $record->created_at, 
                'doctor_name' => optional($record->doctor)->full_name ?? 'N/A',
                'files' => $record->files->map(fn ($f) => [
                    'name' => $f->name,
                    'url' => $f->url,
                ]),
            ];
        });

    return response()->json($records);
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

    return response()->json($doctors);
}


    // Get patient profile
    public function showProfile(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'patient') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $patient = Patient::where('user_id', $user->id)->with('user')->first();

        return response()->json(['patient' => $patient]);
    }

    public function dashboard(Request $request)
{
    $user = $request->user();

    $appointments = $user->patientAppointments()->get();

    // Stats
    $stats = [
        'total_appointments' => $appointments->count(),
        'upcoming' => $appointments->where('status', 'pending')->count(),
        'completed' => $appointments->where('status', 'completed')->count(),
    ];

    // ✅ FIX: Group appointments by month
    $appointments_chart = $appointments
        ->groupBy(function ($a) {
            return \Carbon\Carbon::parse($a->appointment_date)->format('M');
        })
        ->map(function ($group, $month) {
            return [
                'month' => $month,
                'count' => $group->count(),
            ];
        })
        ->values(); 

    $calendar_dates = $appointments->pluck('appointment_date');

    return response()->json([
        'stats' => $stats,
        'appointments_chart' => $appointments_chart,
        'calendar_dates' => $calendar_dates,
        'reminders' => [],
    ]);
}


public function myAppointments(Request $request)
{
    $user = $request->user();

    if ($user->role !== 'patient') {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    $appointments = Appointment::where('patient_id', $user->id)
        ->with(['doctor:id,full_name']) 
        ->orderBy('appointment_date', 'desc')
        ->get()
        ->map(function ($a) {
            return [
                'id' => $a->id,
                'doctor' => $a->doctor?->full_name ?? 'Unknown Doctor', 
                'specialty' => 'General',   
                'date' => $a->appointment_date,
                'time' => $a->appointment_time,
                'status' => $a->status,
            ];
        });

    return response()->json($appointments);
}

public function notifications(Request $request)
{
    $patient = $request->user();

    // Fetch all approved/cancelled appointments where this patient is involved
    $notifications = \App\Models\Appointment::where('patient_id', $patient->id)
        ->whereIn('status', ['approved', 'cancelled', 'completed'])
        ->orderBy('updated_at', 'desc')
        ->get()
        ->map(function ($appt) {
            return [
                'id' => $appt->id,
                'doctor_id' => $appt->doctor_id,
                'doctor_name' => $appt->doctor->full_name ?? 'Doctor',
                'status' => $appt->status,
                'appointment_date' => $appt->appointment_date,
                'reason' => $appt->reason,
                'updated_at' => $appt->updated_at,
            ];
        });

    return response()->json([
        'notifications' => $notifications
    ]);
}


}
