<?php

use App\Http\Controllers\CustomerController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    // Customer routes
    // IMPORTANT: bulk-destroy must come BEFORE resource routes
    // to avoid being caught by the {customer} wildcard
    Route::post('customers/bulk-destroy', [CustomerController::class, 'bulkDestroy'])
        ->name('customers.bulk-destroy');
    Route::resource('customers', CustomerController::class);
});

require __DIR__.'/settings.php';
