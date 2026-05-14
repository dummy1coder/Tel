<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Appointment;
use App\Models\User;

class FixDoctorAppointmentsSeeder extends Seeder
{
    public function run()
    {
        $appointments = Appointment::all();

        foreach ($appointments as $appointment) {

            // Check if doctor_id is missing or invalid
            $doctor = User::where('id', $appointment->doctor_id)
                          ->where('role', 'doctor')
                          ->first();

            if (!$doctor) {
                // Assign a default doctor 
                $defaultDoctor = User::where('role', 'doctor')->first();

                if ($defaultDoctor) {
                    $appointment->doctor_id = $defaultDoctor->id;
                    $appointment->save();

                    $this->command->info("Appointment ID {$appointment->id} assigned to Doctor ID {$defaultDoctor->id}");
                } else {
                    $this->command->warn("No doctor found to assign Appointment ID {$appointment->id}");
                }
            }
        }

        $this->command->info("All appointments processed successfully.");
    }
}
