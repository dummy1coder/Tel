<?php

namespace App\Http\Controllers;

use App\Models\Message;
use Illuminate\Http\Request;
use App\Events\MessageSent;
use App\Events\UserTyping;
use App\Models\User;


class MessageController extends Controller
{
    /* ---------------- PATIENT SIDE ---------------- */
    
    // List all conversations (with unread_count & last message)
    public function patientInbox(Request $request)
{
    $patient = $request->user();

    $doctors = User::where('role', 'doctor')
        ->whereHas('doctorAppointments', function ($q) use ($patient) {
    $q->where('patient_id', $patient->id);
})
        ->select('id', 'full_name', 'email', 'specialization')
        ->get();

    $doctors = $doctors->map(function ($d) use ($patient) {
        $lastMessage = Message::where(function($q) use ($patient, $d) {
                $q->where('sender_id', $patient->id)
                  ->where('receiver_id', $d->id);
            })->orWhere(function($q) use ($patient, $d) {
                $q->where('sender_id', $d->id)
                  ->where('receiver_id', $patient->id);
            })
            ->latest()
            ->first();

        $d->last_message = $lastMessage?->content ?? '';
        $d->updated_at = $lastMessage?->created_at;
        return $d;
    });

    return response()->json($doctors);
}
    // Get messages for conversation with a doctor
    public function patientMessages(Request $request, $doctorId)
    {
        $patient = $request->user();

        $msgs = Message::with(['sender:id,full_name', 'receiver:id,full_name'])
            ->where(function($q) use ($patient, $doctorId){
                $q->where('sender_id', $patient->id)->where('receiver_id', $doctorId);
            })
            ->orWhere(function($q) use ($patient, $doctorId){
                $q->where('sender_id', $doctorId)->where('receiver_id', $patient->id);
            })
            ->orderBy('created_at')
            ->get();

        return response()->json($msgs);
    }

    public function chatPatients(Request $request)
{
    $doctor = $request->user();

    $patients = User::whereHas('appointments', function ($q) use ($doctor) {
            $q->where('doctor_id', $doctor->id);
        })
        ->where('role', 'patient')
        ->select('id', 'full_name', 'email')
        ->get()
        ->map(function ($patient) use ($doctor) {

            // Get last message between them
            $last = Message::where(function ($q) use ($doctor, $patient) {
                    $q->where('sender_id', $doctor->id)
                      ->where('receiver_id', $patient->id);
                })
                ->orWhere(function ($q) use ($doctor, $patient) {
                    $q->where('sender_id', $patient->id)
                      ->where('receiver_id', $doctor->id);
                })
                ->latest()
                ->first();

            return [
                'id' => $patient->id,
                'full_name' => $patient->full_name,
                'email' => $patient->email,
                'last_message' => $last?->content,
                'updated_at' => $last?->created_at,
            ];
        });

    return response()->json($patients);
}


    // Send a message from patient
public function sendFromPatient(Request $request, $doctorId)
{
    $patient = $request->user();

    $request->validate([
        'content' => 'nullable|string|max:1000',
        'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
    ]);

    $imagePath = null;

    if ($request->hasFile('image')) {
        $imagePath = $request->file('image')->store('messages', 'public');
    }

    $msg = Message::create([
        'sender_id' => $patient->id,
        'receiver_id' => $doctorId,
        'content' => $request->content,
        'image' => $imagePath ? asset('storage/' . $imagePath) : null,
    ]);

    broadcast(new MessageSent($msg))->toOthers();

    return response()->json(
        $msg->load('sender:id,full_name', 'receiver:id,full_name')
    );
}



    // Typing event from patient
    public function typingFromPatient(Request $request, $doctorId)
    {
        $patient = $request->user();
        broadcast(new UserTyping($patient->id, $doctorId))->toOthers();
        return response()->json(['status' => 'typing']);
    }

    /* ---------------- DOCTOR SIDE ---------------- */

    public function doctorInbox(Request $request)
{
    $doctor = $request->user();

    $patients = User::where('role', 'patient')
        ->whereHas('patientAppointments', function ($q) use ($doctor) {
            $q->where('doctor_id', $doctor->id); 
        })
        ->select('id', 'full_name', 'email')
        ->get();

    $patients = $patients->map(function ($p) use ($doctor) {
        $lastMessage = \App\Models\Message::where(function($q) use ($doctor, $p) {
                $q->where('sender_id', $doctor->id)
                  ->where('receiver_id', $p->id);
            })->orWhere(function($q) use ($doctor, $p) {
                $q->where('sender_id', $p->id)
                  ->where('receiver_id', $doctor->id);
            })
            ->latest()
            ->first();

        $p->last_message = $lastMessage?->content ?? '';
        $p->updated_at = $lastMessage?->created_at;
        return $p;
    });

    return response()->json($patients);
}

    public function doctorMessages(Request $request, $patientId)
    {
        $doctor = $request->user();

        $msgs = Message::with(['sender:id,full_name', 'receiver:id,full_name'])
            ->where(function($q) use ($doctor, $patientId){
                $q->where('sender_id', $doctor->id)->where('receiver_id', $patientId);
            })
            ->orWhere(function($q) use ($doctor, $patientId){
                $q->where('sender_id', $patientId)->where('receiver_id', $doctor->id);
            })
            ->orderBy('created_at')
            ->get();

        return response()->json($msgs);
    }

    public function sendFromDoctor(Request $request, $patientId)
{
    $doctor = $request->user();

    $request->validate([
        'content' => 'nullable|string|max:1000',
        'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
    ]);

    $imagePath = null;

    if ($request->hasFile('image')) {
        $imagePath = $request->file('image')->store('messages', 'public');
    }

    $msg = Message::create([
        'sender_id' => $doctor->id,
        'receiver_id' => $patientId,
        'content' => $request->content,
        'image' => $imagePath ? asset('storage/' . $imagePath) : null,
    ]);

    broadcast(new MessageSent($msg))->toOthers();

    return response()->json(
        $msg->load('sender:id,full_name', 'receiver:id,full_name')
    );
}


    public function typingFromDoctor(Request $request, $patientId)
    {
        $doctor = $request->user();
        broadcast(new UserTyping($doctor->id, $patientId))->toOthers();
        return response()->json(['status' => 'typing']);
    }

    public function markAsRead(Request $request, $otherId)
    {
        $user = $request->user();
        Message::where('sender_id', $otherId)
            ->where('receiver_id', $user->id)
            ->update(['read' => true]);

        return response()->json(['status' => 'read']);
    }

    public function destroy(Message $message)
    {
        $user = Auth::user();

        if ($message->sender_id !== $user->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $message->update([
            'content' => null,
            'image' => null,
        ]);

        broadcast(new MessageUnsent($message))->toOthers();

        return response()->json(['message' => 'Message deleted']);
    }

    public function unsend(Message $message)
{
    $user = auth()->user();
    if ($message->sender_id !== $user->id) {
        return response()->json(['error' => 'Unauthorized'], 403);
    }

    $message->deleted_at = now();
    $message->content = null;
    $message->image = null;
    $message->save();

    broadcast(new MessageUnsent($message))->toOthers();

    return response()->json(['message' => 'Message deleted', 'id' => $message->id]);
}



}
