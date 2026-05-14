<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'manage users',
            'approve payment',
            'view consultations',
            'start consultation',
            'end consultation',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'api']);
        }

        $admin   = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'api']);
        $doctor  = Role::firstOrCreate(['name' => 'doctor', 'guard_name' => 'api']);
        $patient = Role::firstOrCreate(['name' => 'patient', 'guard_name' => 'api']);

        $admin->syncPermissions(Permission::all());
        $doctor->syncPermissions(['view consultations', 'start consultation', 'end consultation']);
        $patient->syncPermissions(['view consultations']);

        // 🔹 Optional: log for debugging (you can remove later)
        \Log::info('Roles and permissions seeded successfully for guard: api');
    }
}
