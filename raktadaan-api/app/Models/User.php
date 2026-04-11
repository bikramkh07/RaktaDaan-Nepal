<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'password',
        'role',
        'district',
        'city',
        'patient_ward',
        'blood',
        'available',
        'last_donation',
        'rating',
        'donations',
        'avatar',
        'photo',
        'lat',
        'lng',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'available' => 'boolean',
            'lat' => 'decimal:7',
            'lng' => 'decimal:7',
            'rating' => 'decimal:1',
        ];
    }

    public function bloodRequests()
    {
        return $this->hasMany(BloodRequest::class, 'user_id');
    }

    public function acceptedRequests()
    {
        return $this->hasMany(BloodRequest::class, 'donor_id');
    }
    
    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }
}
