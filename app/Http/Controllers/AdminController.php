<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use App\Models\Setting;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Hash;
use App\Services\AdminAuditService;


class AdminController extends Controller
{
    /**
     * Fetch all doctors (both approved and pending)
     */
    public function allDoctors()
    {
        try {
            $doctors = User::with('doctor') 
                ->where('role', 'doctor')
                ->get()
                ->map(function ($user) {
                    return [
                        'id' => $user->id,
                        'full_name' => $user->full_name,
                        'email' => $user->email,
                        'phone' => $user->phone,
                        'specialty' => optional($user->doctor)->specialty ?? 'N/A', 
                        'status' => $user->is_approved ? 'approved' : 'pending',
                        'created_at' => $user->created_at,
                    ];
                });

            return response()->json([
                'doctors' => $doctors
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error fetching doctors',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Fetch pending doctors only
     */
    public function pendingDoctors()
    {
        try {
            $pendingDoctors = User::with('doctor')
                ->where('role', 'doctor')
                ->where('is_approved', false)
                ->get()
                ->map(function ($user) {
                    return [
                        'id' => $user->id,
                        'full_name' => $user->full_name,
                        'email' => $user->email,
                        'phone' => $user->phone,
                        'specialty' => optional($user->doctor)->specialty ?? 'N/A',
                        'status' => 'pending',
                        'created_at' => $user->created_at,
                    ];
                });

            return response()->json([
                'doctors' => $pendingDoctors
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error fetching pending doctors',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Approve a doctor
     */
    public function approveDoctor($doctorId)
    {
        $doctor = User::where('id', $doctorId)
            ->where('role', 'doctor')
            ->firstOrFail();

        $doctor->update(['is_approved' => true]);

        return response()->json([
            'message' => 'Doctor approved successfully',
            'doctor' => [
                'id' => $doctor->id,
                'full_name' => $doctor->full_name,
                'status' => 'approved',
            ]
        ]);
    }

    /**
     * Reject a doctor
     */
    public function rejectDoctor(Request $request, $doctorId)
{
    $request->validate([
        'reason' => 'required|string|min:5'
    ]);

    $doctor = User::where('id', $doctorId)
        ->where('role', 'doctor')
        ->firstOrFail();

    $oldStatus = $doctor->is_approved;

    $doctor->update([
        'is_approved' => false,
        'active' => false
    ]);

    AdminAuditService::log(
        auth()->id(),
        'doctor_rejected',
        'User',
        $doctor->id,
        [
            'previous_status' => $oldStatus,
            'new_status' => false,
            'reason' => $request->reason
        ]
    );

    return response()->json([
        'message' => 'Doctor rejected and account disabled'
    ]);
}


    /**
 * Fetch all users 
 */
public function allUsers()
{
    try {
        $users = User::all()->map(function ($user) {
            return [
                'id' => $user->id,
                'full_name' => $user->full_name,
                'email' => $user->email,
                'role' => $user->role,
                'active' => $user->role === 'doctor' ? (bool) $user->is_approved : true,
                'created_at' => $user->created_at,
            ];
        });

        return response()->json([
            'users' => $users
        ]);

    } catch (\Exception $e) {
        return response()->json([
            'message' => 'Error fetching users',
            'error' => $e->getMessage()
        ], 500);
    }
}


/**
 * Toggle user active status
 */
public function toggleUserStatus(Request $request, $id)
{
    $request->validate([
        'active' => 'required|boolean',
        'reason' => 'required|string|min:5'
    ]);

    $user = User::findOrFail($id);

    if ($user->hasRole('super-admin')) {
        return response()->json(['message' => 'Cannot disable super admin'], 403);
    }

    $oldStatus = $user->active;
    $newStatus = $request->active;

    if ($oldStatus === $newStatus) {
        return response()->json([
            'message' => 'No changes made. User already has this status.'
        ]);
    }

    $user->update([
        'active' => $newStatus
    ]);

    AdminAuditService::log(
        auth()->id(),
        $newStatus ? 'user_activated' : 'user_deactivated',
        'User',
        $user->id,
        [
            'previous_status' => $oldStatus,
            'new_status' => $newStatus,
            'reason' => $request->reason
        ]
    );

    return response()->json([
        'message' => $newStatus ? 'User activated successfully' : 'User deactivated successfully'
    ]);
}


 public function createAdmin(Request $request)
{
    if (!auth()->user()->hasRole('super-admin')) {
        return response()->json(['message' => 'Forbidden'], 403);
    }

    $validated = $request->validate([
        'full_name' => 'required|string|max:255',
        'email' => 'required|email|unique:users,email',
        'password' => 'required|string|min:6|confirmed',
    ]);

    $user = User::create([
        'full_name' => $validated['full_name'],
        'email' => $validated['email'],
        'password' => Hash::make($validated['password']),
        'role' => 'admin',
        'is_approved' => true,
    ]);

    $user->assignRole('admin');

    return response()->json(['message' => 'Admin created']);
}

    public function allAdmins(Request $request)
    {
        $user = $request->user();

        $admins = User::role(['admin', 'super-admin'])
            ->when($user->role !== 'super-admin', function ($q) {
                return $q->where('role', 'admin');
            })
            ->get(['id', 'full_name', 'email', 'role', 'created_at']);

        return response()->json([
            'admins' => $admins
        ]);
    }


// Get system settings
    public function getSystemSettings()
    {
        $defaultSettings = [
            'siteName' => config('app.name', 'TeleMed'),
            'emailNotifications' => true,
            'smsNotifications' => false,
            'allowPatientRegistration' => true,
            'maintenanceMode' => false,
        ];

        $settings = Setting::all()->pluck('value', 'key')->toArray();

        $settings = array_merge($defaultSettings, $settings);

        // Convert boolean strings to bool
        foreach ($settings as $key => $value) {
            if ($value === '1') $settings[$key] = true;
            if ($value === '0') $settings[$key] = false;
        }

        return response()->json($settings);
    }

    public function updateSystemSettings(Request $request)
    {
        $request->validate([
            'siteName' => 'required|string|max:255',
            'emailNotifications' => 'required|boolean',
            'smsNotifications' => 'required|boolean',
            'allowPatientRegistration' => 'required|boolean',
            'maintenanceMode' => 'required|boolean',
        ]);

        $data = $request->only([
            'siteName',
            'emailNotifications',
            'smsNotifications',
            'allowPatientRegistration',
            'maintenanceMode'
        ]);

        foreach ($data as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value]);
        }

        return response()->json([
            'message' => 'Settings saved successfully',
            'settings' => $data
        ]);
    }

    public function updatePatient(Request $request, $id)
{
    $patient = Patient::findOrFail($id);
    $oldData = $patient->toArray();

    $patient->update($request->all());

    // Log the update
    AdminAuditService::log(
        auth()->id(),
        'update_patient',
        'Patient',
        $patient->id,
        [
            'old' => $oldData,
            'new' => $patient->toArray()
        ]
    );

    return response()->json(['message' => 'Patient updated successfully']);
}

}
