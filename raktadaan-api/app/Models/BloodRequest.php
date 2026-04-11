<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BloodRequest extends Model
{
    use HasFactory;
    
    protected $fillable = [
        'user_id', 'blood', 'type', 'hospital', 'hospital_lat', 'hospital_lng',
        'location', 'hours_left', 'patient_name', 'patient_ward', 'compensation',
        'distance', 'units', 'condition', 'contact', 'report_photo',
        'accepted', 'received', 'donor_id'
    ];

    public function seeker()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function donor()
    {
        return $this->belongsTo(User::class, 'donor_id');
    }
}
