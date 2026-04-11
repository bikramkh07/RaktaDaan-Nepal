<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DonorController;
use App\Http\Controllers\Api\RequestController;
use App\Http\Controllers\Api\HospitalController;
use App\Http\Controllers\Api\NotificationController;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::get('/donors', [DonorController::class, 'index']);
Route::get('/hospitals', [HospitalController::class, 'index']);
Route::get('/requests', [RequestController::class, 'index']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    
    // Donor specific
    Route::put('/donors/availability', [DonorController::class, 'updateAvailability']);
    
    // Requests
    Route::post('/requests', [RequestController::class, 'store']);
    Route::post('/requests/{id}/accept', [RequestController::class, 'accept']);
    Route::post('/requests/{id}/receive', [RequestController::class, 'markReceived']);
    
    // Hospital stock updates
    Route::post('/hospitals/stock', [HospitalController::class, 'updateStock']);
    
    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
});
