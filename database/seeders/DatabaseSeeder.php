<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\Task;
use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create admin user
        User::firstOrCreate(
            ['email' => 'admin@test.com'],
            [
                'name' => 'Admin User',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
            ]
        );

        // Create additional users
        User::factory(10)->create();

        // Seed customers with realistic data
        Customer::factory(100000)->create();

        // Seed tasks with realistic data
        Task::factory(500)->create();
    }
}
