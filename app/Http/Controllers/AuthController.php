<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // REGISTER
    public function register(Request $request)
{
    // VALIDATE INPUT
    $request->validate([
    'full_name' => 'required|string|max:255',
    'email' => [
        'required',
        'email',
        function ($attribute, $value, $fail) use ($request) {
            if (User::where('email', $value)->where('role', $request->role)->exists()) {
                $fail('This email is already registered for this role.');
            }
        },
    ],
    'role' => 'required|in:patient,doctor,admin',
    'password' => 'required|string|confirmed',
    'specialty' => 'required_if:role,doctor|string|max:255',
    'license_number' => 'required_if:role,doctor|string|max:255',
    'profile_pic' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
]);

    // HANDLE PROFILE PICTURE
    $profilePicPath = null;
    if ($request->hasFile('profile_pic')) {
        $profilePicPath = $request->file('profile_pic')->store('profile_pics', 'public');
    }

    // DETERMINE APPROVAL STATUS
    $isApproved = $request->role === 'patient';

    // CREATE USER
    $user = User::create([
        'full_name' => $request->full_name,
        'email' => $request->email,
        'phone' => $request->phone,
        'role' => $request->role,
        'profile_pic' => $profilePicPath,
        'is_approved' => $isApproved,
        'password' => Hash::make($request->password),
    ]);

    // ASSIGN ROLE
    $user->assignRole($request->role);

    // IF DOCTOR, CREATE DOCTOR PROFILE
    if ($request->role === 'doctor') {
        $user->doctor()->create([
            'specialty' => $request->specialty,
            'license_number' => $request->license_number,
        ]);
    }

    // GENERATE TOKEN ONLY IF APPROVED
    $token = $isApproved ? $user->createToken('authToken')->plainTextToken : null;

    // RETURN RESPONSE
    return response()->json([
        'user' => $user,
        'doctor' => $user->doctor ?? null,
        'token' => $token,
        'message' => $isApproved
            ? 'Registration successful! You can login now.'
            : 'Registration successful! Your account is pending admin approval.',
    ]);
}



    // LOGIN
  public function login(Request $request)
{
    $request->validate([
        'email' => 'required|email',
        'password' => 'required|string',
        'role' => 'required|in:patient,doctor,admin',
    ]);

    // Fetch the user for the requested role
    $user = User::where('email', $request->email)
                ->where('role', $request->role)
                ->first();

    if (! $user || ! Hash::check($request->password, $user->password)) {
        return response()->json(['message' => 'Invalid credentials'], 401);
    }

    // Doctor must be approved
    if ($request->role === 'doctor' && ! $user->is_approved) {
        return response()->json([
    'user' => $user,
    'token' => null,
    'message' => 'Doctor pending approval'
], 200);
    }

    $token = $user->createToken('auth_token')->plainTextToken;

    return response()->json([
        'token' => $token,
        'user' => $user,
    ]);
}




// public function approveDoctor(Request $request, $doctorId)
// {
//     // Ensure only admin can approve doctors
//     if (!$request->user()->hasRole('admin', 'api')) {
//         return response()->json(['message' => 'Unauthorized'], 403);
//     }

//     $doctor = User::where('id', $doctorId)
//                   ->where('role', 'doctor')
//                   ->first();

//     if (!$doctor) {
//         return response()->json(['message' => 'Doctor not found'], 404);
//     }

//     if ($doctor->is_approved) {
//         return response()->json(['message' => 'Doctor already approved'], 400);
//     }

//     $doctor->is_approved = true;
//     $doctor->save();

//     $token = $doctor->createToken('authToken')->plainTextToken;

//     return response()->json([
//         'doctor' => $doctor,
//         'token' => $token,
//         'message' => 'Doctor approved successfully',
//     ]);
// }


// public function pendingDoctors(Request $request)
// {
//     // Ensure only admin can access
//     if (!$request->user()->hasRole('admin', 'api')) {
//         return response()->json(['message' => 'Unauthorized'], 403);
//     }

//     // Get doctors awaiting approval
//     $pendingDoctors = User::where('role', 'doctor')
//                           ->where('is_approved', false)
//                           ->get(['id', 'full_name', 'email', 'phone', 'created_at']);

//     return response()->json([
//         'pending_doctors' => $pendingDoctors,
//     ]);
// }

// public function rejectDoctor(Request $request, $doctorId)
// {
//     if (!$request->user()->hasRole('admin', 'api')) {
//         return response()->json(['message' => 'Unauthorized'], 403);
//     }

//     $doctor = User::where('id', $doctorId)
//                   ->where('role', 'doctor')
//                   ->where('is_approved', false)
//                   ->first();

//     if (!$doctor) {
//         return response()->json(['message' => 'Doctor not found or already approved'], 404);
//     }

//     $doctor->delete();

//     return response()->json(['message' => 'Doctor registration rejected and removed']);
// }




    // LOGOUT
    public function logout(Request $request)
    {
        $request->user()->tokens()->delete();

        return response()->json([
            'message' => 'Logged out successfully'
        ]);
    }

    // GET AUTHENTICATED USER
    public function me(Request $request)
    {
        return response()->json($request->user());
    }
}
