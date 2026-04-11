<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\BloodRequest;

class RequestController extends Controller
{
    public function index()
    {
        return response()->json(BloodRequest::with(['seeker', 'donor'])->orderBy('created_at', 'desc')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'blood' => 'required|string',
            'type' => 'required|string',
            'hospital' => 'required|string',
            'hospital_lat' => 'nullable|numeric',
            'hospital_lng' => 'nullable|numeric',
            'location' => 'required|string',
            'hours_left' => 'required|integer',
            'patient_name' => 'required|string',
            'patient_ward' => 'required|string',
            'compensation' => 'nullable|integer',
            'units' => 'required|integer',
            'condition' => 'nullable|string',
            'contact' => 'required|string',
        ]);

        $validated['user_id'] = $request->user()->id;

        $r = BloodRequest::create($validated);
        
        return response()->json($r->load('seeker'));
    }

    public function accept(Request $request, $id)
    {
        $r = BloodRequest::findOrFail($id);
        $user = $request->user();

        if ($user->role !== 'donor') {
            return response()->json(['error' => 'Only donors can accept'], 403);
        }

        $r->update([
            'accepted' => true,
            'donor_id' => $user->id
        ]);
        
        // Log donation count
        $user->increment('donations');

        return response()->json($r);
    }

    public function markReceived(Request $request, $id)
    {
        $r = BloodRequest::findOrFail($id);
        
        $r->update([
            'received' => true
        ]);

        return response()->json($r);
    }
}
