<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'full_name' => 'Admin',
                'role' => 'admin',
                'is_approved' => true,
                'password' => Hash::make('12345678'),
            ]
        );

        $admin->assignRole('admin');
    }
}
