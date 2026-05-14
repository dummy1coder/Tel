<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use Illuminate\Http\Request;

class AppointmentController extends Controller
{
    public function book(Request $request)
    {
        $request->validate([
            'doctor_id' => 'required|exists:users,id',
            'appointment_date' => 'required|date',
            'appointment_time' => 'required',
            'reason' => 'nullable|string'
        ]);

        $appointment = Appointment::create([
            'patient_id' => $request->user()->id,
            'doctor_id' => $request->doctor_id,
            'appointment_date' => $request->appointment_date,
            'appointment_time' => $request->appointment_time,
            'reason' => $request->reason,
            'status' => 'pending' 
        ]);

        // Load doctor info
        $appointment->load('doctor:id,full_name,specialization,email');

        return response()->json([
            'message' => 'Appointment booked successfully',
            'appointment' => $appointment
        ]);
    }

    public function adminAppointments()
{
    $appointments = Appointment::with([
            'patient:id,full_name,email',
            'doctor:id,full_name,email'
        ])
        ->orderBy('appointment_date', 'desc')
        ->orderBy('appointment_time', 'desc')
        ->get();

    return response()->json($appointments);
}


    // GET PATIENT APPOINTMENTS
    public function myAppointments(Request $request)
{
    $patient = $request->user(); // logged-in patient

    // Make sure patient has appointments
    $appointments = Appointment::with('doctor:id,full_name,specialization,email')
        ->where('patient_id', $patient->id)
        ->orderBy('appointment_date', 'desc')
        ->orderBy('appointment_time', 'desc')
        ->get()
        ->map(function($appt) {
            return [
                'id' => $appt->id,
                'doctor' => [
                    'id' => $appt->doctor->id ?? null,
                    'full_name' => $appt->doctor->full_name ?? 'Unknown Doctor',
                    'specialization' => $appt->doctor->specialization ?? 'General',
                ],
                'appointment_date' => $appt->appointment_date,
                'appointment_time' => $appt->appointment_time,
                'status' => $appt->status ?? 'pending',
                'reason' => $appt->reason ?? '',
            ];
        });

    return response()->json($appointments);
}

    // DOCTOR SIDE
    public function doctorAppointments(Request $request)
{
    $doctor = $request->user();

    $appointments = Appointment::with('patient:id,full_name,email')
        ->where('doctor_id', $doctor->id)
        ->orderBy('appointment_date', 'desc')
        ->orderBy('appointment_time', 'desc')
        ->get();

    return response()->json($appointments);
}


    public function approve($id)
    {
        $appointment = Appointment::findOrFail($id);
        $appointment->update(['status' => 'approved']);

        return response()->json(['message' => 'Approved']);
    }

    public function cancel(Request $request, $id)
    {
        $appointment = Appointment::findOrFail($id);

        // Only allow the patient who booked the appointment to cancel it
        if ($appointment->patient_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Only pending or approved appointments can be cancelled
        if (in_array($appointment->status, ['completed', 'cancelled'])) {
            return response()->json(['message' => 'Cannot cancel this appointment'], 400);
        }

        $appointment->update(['status' => 'cancelled']);

        return response()->json([
            'message' => 'Appointment cancelled successfully',
            'appointment' => $appointment
        ]);
    }

    public function destroy($id)
    {
        $appointment = Appointment::findOrFail($id);
        $appointment->delete();
        return response()->json(['message' => 'Appointment deleted successfully']);
    }

}
