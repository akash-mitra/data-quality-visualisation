<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\MockDataController;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/dashboard', function () {
    return view('dashboard');
});

Route::get('/api/assertion-data', [MockDataController::class, 'assertion']);


Route::get('/api/volumetrics-data', [MockDataController::class, 'volumetrics']);
