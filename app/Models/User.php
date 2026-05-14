<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

use Spatie\Permission\Traits\HasRoles;
use Laravel\Sanctum\HasApiTokens;
use App\Models\Doctor;
use App\Models\Appointment;
use App\Models\Message;
use App\Models\Notification;
use App\Models\MedicalRecord;

class User extends Authenticatable
{
    use HasApiTokens, HasRoles, Notifiable;

    protected $guard_name = 'api';

    protected $fillable = [
        'full_name',
        'email',
        'phone',
        'profile_pic',
        'password',
        'is_approved',
        'role', 
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    public function doctor()
    {
        return $this->hasOne(Doctor::class); 
    }

    public function doctorAppointments()
    {
        return $this->hasMany(Appointment::class, 'doctor_id');
    }

    public function patientAppointments()
{
    return $this->hasMany(Appointment::class, 'patient_id');
}

    public function receivedMessages()
    {
        return $this->hasMany(Message::class, 'receiver_id');
    }

    public function myPatients()
{
    return $this->hasManyThrough(
        User::class,          
        Appointment::class,   
        'doctor_id',          
        'id',                 
        'id',                
        'patient_id'          
    );
}

public function myDoctors()
{
    return $this->hasManyThrough(
        User::class,
        Appointment::class,
        'patient_id',
        'id',
        'id',
        'doctor_id'
    );
}

public function customNotifications()
{
    return $this->hasMany(Notification::class, 'notifiable_id');
}

public function medicalRecords()
{
    return $this->hasMany(MedicalRecord::class, 'user_id');
}

public function isSuperAdmin(): bool
{
    return $this->hasRole('super-admin');
}

public function isAdmin(): bool
{
    return $this->hasRole('admin');
}

}
