<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use App\Models\Hospital;
use App\Models\BloodStock;
use App\Models\BloodRequest;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Donors
        $donors = [
            ['role' => 'donor', 'name' => 'Bikram Khadka', 'phone' => '9841234567', 'email' => 'bikram@gmail.com', 'password' => Hash::make('bikram123'), 'blood' => 'B+', 'district' => 'Kathmandu', 'city' => 'Baneshwor', 'available' => true, 'last_donation' => '2024-10-15', 'rating' => 4.8, 'donations' => 7, 'avatar' => 'BK', 'lat' => 27.6915, 'lng' => 85.3420],
            ['role' => 'donor', 'name' => 'Sandeep Amatya', 'phone' => '9851234567', 'email' => 'sandeep@gmail.com', 'password' => Hash::make('sandeep123'), 'blood' => 'O+', 'district' => 'Kathmandu', 'city' => 'Thamel', 'available' => true, 'last_donation' => '2024-09-20', 'rating' => 4.5, 'donations' => 4, 'avatar' => 'SA', 'lat' => 27.7153, 'lng' => 85.3123],
            ['role' => 'donor', 'name' => 'Gaurav Sapkota', 'phone' => '9861234567', 'email' => 'gaurav@gmail.com', 'password' => Hash::make('gaurav123'), 'blood' => 'A+', 'district' => 'Lalitpur', 'city' => 'Patan', 'available' => false, 'last_donation' => '2025-01-10', 'rating' => 4.9, 'donations' => 12, 'avatar' => 'GS', 'lat' => 27.6710, 'lng' => 85.3250],
            ['role' => 'donor', 'name' => 'Gagan Sapkota', 'phone' => '9871234567', 'email' => 'gagan@gmail.com', 'password' => Hash::make('gagan123'), 'blood' => 'AB+', 'district' => 'Bhaktapur', 'city' => 'Suryabinayak', 'available' => true, 'last_donation' => '2024-08-05', 'rating' => 4.2, 'donations' => 3, 'avatar' => 'GG', 'lat' => 27.6650, 'lng' => 85.4350],
            ['role' => 'donor', 'name' => 'Salin Shrestha', 'phone' => '9881234567', 'email' => 'salin@gmail.com', 'password' => Hash::make('salin123'), 'blood' => 'O-', 'district' => 'Kathmandu', 'city' => 'Chabahil', 'available' => true, 'last_donation' => '2024-11-22', 'rating' => 5.0, 'donations' => 15, 'avatar' => 'SS', 'lat' => 27.7187, 'lng' => 85.3390],
            ['role' => 'donor', 'name' => 'Achut Rai', 'phone' => '9891234567', 'email' => 'achut@gmail.com', 'password' => Hash::make('achut123'), 'blood' => 'B-', 'district' => 'Kathmandu', 'city' => 'Koteshwor', 'available' => true, 'last_donation' => '2024-12-01', 'rating' => 4.6, 'donations' => 5, 'avatar' => 'AR', 'lat' => 27.6780, 'lng' => 85.3480],
        ];

        foreach ($donors as $donor) {
            User::create($donor);
        }

        // Seekers
        $seekers = [
            ['role' => 'seeker', 'name' => 'Bikram Khadka', 'phone' => '9811111111', 'email' => 'bikram.s@gmail.com', 'password' => Hash::make('bikram123'), 'district' => 'Kathmandu', 'city' => 'Baneshwor', 'patient_ward' => 'Ward 12'],
            ['role' => 'seeker', 'name' => 'Sandeep Amatya', 'phone' => '9822222222', 'email' => 'sandeep.s@gmail.com', 'password' => Hash::make('sandeep123'), 'district' => 'Lalitpur', 'city' => 'Patan', 'patient_ward' => 'ICU'],
            ['role' => 'seeker', 'name' => 'Gaurav Sapkota', 'phone' => '9833333333', 'email' => 'gaurav.s@gmail.com', 'password' => Hash::make('gaurav123'), 'district' => 'Bhaktapur', 'city' => 'Suryabinayak', 'patient_ward' => 'Ward 5'],
        ];

        foreach ($seekers as $seeker) {
            User::create($seeker);
        }

        // Hospitals
        $hospitals = [
            ['name' => 'Bir Hospital', 'name_np' => 'वीर अस्पताल', 'email' => 'blood@birhospital.com', 'phone' => '01-4221119', 'address' => 'Mahabouddha, Kathmandu', 'type' => 'Government', 'lat' => 27.7006, 'lng' => 85.3130],
            ['name' => 'TUTH', 'name_np' => 'त्रिवि शिक्षण अस्पताल', 'email' => 'blood@tuth.edu.np', 'phone' => '01-4411111', 'address' => 'Maharajgunj, Kathmandu', 'type' => 'Government', 'lat' => 27.7367, 'lng' => 85.3315],
            ['name' => 'Patan Hospital', 'name_np' => 'पाटन अस्पताल', 'email' => 'info@patanhospital.org', 'phone' => '01-5522266', 'address' => 'Lagankhel, Lalitpur', 'type' => 'Government', 'lat' => 27.6644, 'lng' => 85.3180],
            ['name' => 'Bhaktapur Hospital', 'name_np' => 'भक्तपुर अस्पताल', 'email' => 'info@bhaktapurhospital.gov.np', 'phone' => '01-6610676', 'address' => 'Dudhpati, Bhaktapur', 'type' => 'Government', 'lat' => 27.6745, 'lng' => 85.4245],
            ['name' => 'Grande Hospital', 'name_np' => 'ग्राण्डी अस्पताल', 'email' => 'info@grandehospital.com', 'phone' => '01-5159266', 'address' => 'Tokha, Kathmandu', 'type' => 'Private', 'lat' => 27.7484, 'lng' => 85.3226],
        ];

        foreach ($hospitals as $hospData) {
            $h = Hospital::create($hospData);
            
            // Assign fake stock to Bir Hospital
            if ($h->name === 'Bir Hospital') {
                $stocks = [
                    'A+' => 8, 'A-' => 2, 'B+' => 5, 'B-' => 0, 'AB+' => 3, 'AB-' => 1, 'O+' => 10, 'O-' => 1
                ];
                foreach ($stocks as $group => $units) {
                    BloodStock::create([
                        'hospital_id' => $h->id,
                        'blood_group' => $group,
                        'units' => $units
                    ]);
                }
            } else {
                $stocks = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
                foreach ($stocks as $group) {
                    BloodStock::create([
                        'hospital_id' => $h->id,
                        'blood_group' => $group,
                        'units' => rand(0, 15)
                    ]);
                }
            }
        }

        // Blood Requests
        $requests = [
            ['user_id' => 6, 'blood' => 'B+', 'type' => 'urgent', 'hospital' => 'Bir Hospital', 'location' => 'Mahabouddha, KTM', 'hours_left' => 3, 'patient_name' => 'Gaurav Sapkota', 'patient_ward' => 'Ward 12', 'compensation' => 500, 'distance' => 1.2, 'units' => 2, 'condition' => 'Surgery', 'contact' => '+977-9811111111', 'hospital_lat' => 27.7006, 'hospital_lng' => 85.3130, 'created_at' => now()->subHours(2)],
            ['user_id' => 7, 'blood' => 'O+', 'type' => 'normal', 'hospital' => 'Grande Hospital', 'location' => 'Tokha, Kathmandu', 'hours_left' => 24, 'patient_name' => 'Gagan Sapkota', 'patient_ward' => 'ICU', 'compensation' => 0, 'distance' => 4.5, 'units' => 1, 'condition' => 'Post-accident', 'contact' => '+977-9822222222', 'hospital_lat' => 27.7484, 'hospital_lng' => 85.3226, 'created_at' => now()->subHours(5)],
            ['user_id' => 8, 'blood' => 'A-', 'type' => 'urgent', 'hospital' => 'Norvic Hospital', 'location' => 'Thapathali', 'hours_left' => 1, 'patient_name' => 'Salin Shrestha', 'patient_ward' => 'Ward 5', 'compensation' => 1000, 'distance' => 2.8, 'units' => 3, 'condition' => 'Critical ICU', 'contact' => '+977-9833333333', 'hospital_lat' => 27.6933, 'hospital_lng' => 85.3168, 'created_at' => now()->subMinutes(30)],
        ];

        foreach ($requests as $req) {
            BloodRequest::create($req);
        }
    }
}
