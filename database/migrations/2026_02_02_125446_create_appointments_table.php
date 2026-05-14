<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
{
    Schema::create('appointments', function (Blueprint $table) {
        $table->id();

        // Doctor who will attend the patient
        $table->foreignId('doctor_id')
              ->constrained('users')
              ->cascadeOnDelete();

        // Patient who booked
        $table->foreignId('patient_id')
              ->constrained('users')
              ->cascadeOnDelete();

        // Appointment details
        $table->dateTime('appointment_date');
        $table->time('appointment_time');

        $table->enum('status', [
            'pending',
            'approved',
            'cancelled',
            'completed'
        ])->default('pending');

        $table->text('reason')->nullable();
        $table->text('doctor_notes')->nullable();

        $table->timestamps();
    });
}


    /**
     * Reverse the migrations.
     */
    public function down()
{
    Schema::dropIfExists('appointments');
}

};
