<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Patient extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'dob',
        'gender',
        'blood_type',
        'medical_history',
        'address',
        'emergency_contact_name',
        'emergency_contact_phone',
        // 'profile_image',
    ];

    // Relationship: each patient belongs to one user
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Accessor for image URL
    // public function getProfileImageUrlAttribute()
    // {
    //     return $this->profile_image
    //         ? asset('storage/' . $this->profile_image)
    //         : null;
    // }
}
