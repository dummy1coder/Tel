<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

use Spatie\Permission\Models\Role;

class RoleSeeder extends Seeder
{
    public function run()
{
    foreach (['patient', 'doctor', 'admin', 'super-admin'] as $role) {
        Role::firstOrCreate([
            'name' => $role,
            'guard_name' => 'api'
        ]);
    }
}
}

