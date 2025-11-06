<?php

namespace Database\Factories;

use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Task>
 */
class TaskFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var class-string<\Illuminate\Database\Eloquent\Model>
     */
    protected $model = Task::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'task_id' => 'TASK-'.strtoupper(fake()->unique()->bothify('####')),
            'title' => fake()->sentence(6),
            'description' => fake()->paragraph(3),
            'label' => fake()->randomElement(['enhancement', 'documentation', 'feature', 'bug']),
            'status' => fake()->randomElement(['canceled', 'in-progress', 'done', 'todo']),
            'priority' => fake()->randomElement(['high', 'low', 'medium']),
            'estimated_hours' => fake()->randomFloat(2, 1, 40),
            'assigned_to' => User::inRandomOrder()->first()?->id ?? null,
            'due_date' => fake()->optional()->dateTimeBetween('now', '+3 months'),
        ];
    }
}

