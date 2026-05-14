<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Appointment;

class DashboardController extends Controller
{
    public function stats()
    {
        // Total users
        $totalUsers = User::count();

        // Total doctors (all users with role 'doctor')
        $totalDoctors = User::where('role', 'doctor')->count();

        // Pending doctor approvals (role = doctor and not approved)
        $pendingDoctors = User::where('role', 'doctor')
                              ->where('is_approved', false)
                              ->count();

        // Appointments for today
        $appointmentsToday = Appointment::whereDate(
            'appointment_date',
            now()->toDateString()
        )->count();

        return response()->json([
            'total_users' => $totalUsers,
            'total_doctors' => $totalDoctors,
            'pending_doctors' => $pendingDoctors,
            'appointments_today' => $appointmentsToday,
        ]);
    }
}