<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Hospital extends Model
{
    use HasFactory;
    
    protected $fillable = [
        'name', 'name_np', 'email', 'phone', 'address', 'type', 'lat', 'lng'
    ];

    public function bloodStocks()
    {
        return $this->hasMany(BloodStock::class);
    }
}
