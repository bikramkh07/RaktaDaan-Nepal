<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('blood_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // The seeker
            $table->string('blood');
            $table->enum('type', ['normal', 'urgent'])->default('normal');
            $table->string('hospital');
            $table->decimal('hospital_lat', 10, 7)->nullable();
            $table->decimal('hospital_lng', 10, 7)->nullable();
            $table->string('location');
            $table->integer('hours_left')->default(24);
            $table->string('patient_name');
            $table->string('patient_ward');
            $table->integer('compensation')->default(0);
            $table->decimal('distance', 8, 2)->nullable();
            $table->integer('units')->default(1);
            $table->string('condition')->nullable();
            $table->string('contact');
            $table->string('report_photo')->nullable();
            $table->boolean('accepted')->default(false);
            $table->boolean('received')->default(false);
            $table->foreignId('donor_id')->nullable()->constrained('users')->onDelete('set null'); // The donor who accepted
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('blood_requests');
    }
};
