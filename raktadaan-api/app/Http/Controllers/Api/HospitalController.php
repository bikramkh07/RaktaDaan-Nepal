<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Hospital;
use App\Models\BloodStock;

class HospitalController extends Controller
{
    public function index()
    {
        return response()->json(Hospital::with('bloodStocks')->get());
    }

    public function updateStock(Request $request)
    {
        $data = $request->validate([
            'hospital_id' => 'required|exists:hospitals,id',
            'stock' => 'required|array'
        ]);

        foreach ($data['stock'] as $group => $units) {
            BloodStock::updateOrCreate(
                ['hospital_id' => $data['hospital_id'], 'blood_group' => $group],
                ['units' => $units]
            );
        }

        return response()->json(['success' => true]);
    }
}
