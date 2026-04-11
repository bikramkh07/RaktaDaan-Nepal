<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;

class DonorController extends Controller
{
    public function index()
    {
        return response()->json(User::where('role', 'donor')->get());
    }

    public function updateAvailability(Request $request)
    {
        $request->user()->update([
            'available' => $request->available
        ]);

        return response()->json(['success' => true]);
    }
}
