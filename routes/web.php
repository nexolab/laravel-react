<?php

use App\Http\Controllers\CustomerController;
use App\Http\Controllers\TaskController;
use App\Models\Customer;
use App\Models\Task;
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
        return Inertia::render('dashboard', [
            'stats' => [
                'tasks' => [
                    'total' => Task::count(),
                    'todo' => Task::where('status', 'todo')->count(),
                    'in_progress' => Task::where('status', 'in-progress')->count(),
                    'done' => Task::where('status', 'done')->count(),
                    'canceled' => Task::where('status', 'canceled')->count(),
                    'high_priority' => Task::where('priority', 'high')->count(),
                    'overdue' => Task::where('due_date', '<', now())
                        ->whereNotIn('status', ['done', 'canceled'])
                        ->count(),
                ],
                'customers' => [
                    'total' => Customer::count(),
                    'active' => Customer::where('status', 'active')->count(),
                    'inactive' => Customer::where('status', 'inactive')->count(),
                    'pending' => Customer::where('status', 'pending')->count(),
                ],
            ],
        ]);
    })->name('dashboard');

    // Customer routes
    // IMPORTANT: bulk-destroy must come BEFORE resource routes
    // to avoid being caught by the {customer} wildcard
    Route::post('customers/bulk-destroy', [CustomerController::class, 'bulkDestroy'])
        ->name('customers.bulk-destroy');
    Route::resource('customers', CustomerController::class);

    // Task routes
    Route::post('tasks/bulk-destroy', [TaskController::class, 'bulkDestroy'])
        ->name('tasks.bulk-destroy');
    Route::resource('tasks', TaskController::class);
});

require __DIR__.'/settings.php';
