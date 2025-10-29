<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AssertionDataController;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/dashboard', function () {
    return view('dashboard');
});

Route::get('/api/assertion-data', [AssertionDataController::class, 'index']);
