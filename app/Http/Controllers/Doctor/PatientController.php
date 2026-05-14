<?php

namespace App\Http\Controllers\Doctor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Appointment;
use Illuminate\Support\Facades\Auth;

class PatientController extends Controller
{
    public function index()
    {
        $doctor = Auth::user();

        // Get unique patients linked to this doctor via appointments
        $patients = User::where('role', 'patient')
            ->whereHas('appointments', function ($q) use ($doctor) {
                $q->where('doctor_id', $doctor->id);
            })
            ->get()
            ->map(function ($patient) use ($doctor) {

                $lastVisit = Appointment::where('doctor_id', $doctor->id)
                    ->where('patient_id', $patient->id)
                    ->latest()
                    ->first();

                return [
                    'id' => $patient->id,
                    'full_name' => $patient->full_name,
                    'email' => $patient->email,
                    'phone' => $patient->phone ?? null,
                    'last_visit' => $lastVisit?->date,
                ];
            });

        return response()->json([
            'patients' => $patients
        ]);
    }
}
