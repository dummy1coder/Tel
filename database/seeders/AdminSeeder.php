<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class AdminSeeder extends Seeder
{
    public function run()
{
    $email = env('ADMIN_EMAIL', 'admin@telemed.com');
    $password = env('ADMIN_PASSWORD', 'Admin@123');

    $role = Role::firstOrCreate([
        'name' => 'admin',
        'guard_name' => 'api'
    ]);

    $admin = User::updateOrCreate(
        ['email' => $email],
        [
            'full_name' => 'System Admin',
            'password' => Hash::make($password),
            'role' => 'admin',
            'is_approved' => true,
        ]
    );

    $admin->syncRoles([$role]);
}
}
