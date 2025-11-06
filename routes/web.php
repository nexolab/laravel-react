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
    Route::resource('customers', CustomerController::class);
    Route::post('customers/bulk-destroy', [CustomerController::class, 'bulkDestroy'])
        ->name('customers.bulk-destroy');
});

require __DIR__.'/settings.php';
