<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Customer>
 */
class CustomerFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'first_name' => fake()->firstName(),
            'last_name' => fake()->lastName(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->phoneNumber(),
            'avatar' => null, // Will use default avatar
            'company' => fake()->boolean(70) ? fake()->company() : null,
            'address' => fake()->streetAddress(),
            'city' => fake()->city(),
            'state' => fake()->stateAbbr(),
            'zip_code' => fake()->postcode(),
            'country' => fake()->randomElement(['USA', 'Canada', 'UK', 'Australia']),
            'status' => fake()->randomElement(['active', 'inactive', 'pending']),
            'date_of_birth' => fake()->date('Y-m-d', '-18 years'),
            'notes' => fake()->boolean(30) ? fake()->sentence(10) : null,
        ];
    }
}
