<?php 

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('full_name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->string('profile_pic')->nullable();

            // Roles
            $table->enum('role', ['patient', 'doctor', 'admin', 'super-admin'])
                  ->default('patient');
            $table->unique(['email', 'role']);
            $table->boolean('is_approved')->default(true);
            $table->boolean('active')->default(true);

            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};