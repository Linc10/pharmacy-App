<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create admin user
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@pharmacy.com',
            'password' => Hash::make('password123'),
            'role' => 'admin',
        ]);


        // Create categories
        $antibiotics = Category::create([
            'name' => 'Antibiotics',
            'description' => 'Antibiotic medications',
        ]);

        $painRelief = Category::create([
            'name' => 'Pain Relief',
            'description' => 'Pain relief medications',
        ]);

        $vitamins = Category::create([
            'name' => 'Vitamins',
            'description' => 'Vitamin supplements',
        ]);

        // Create suppliers
        $supplier1 = Supplier::create([
            'name' => 'Generic Pharma',
            'email' => 'supplier@genericpharma.com',
            'phone' => '+1234567890',
            'address' => '123 Pharma St',
            'city' => 'New York',
            'zip_code' => '10001',
            'contact_person' => 'John Doe',
        ]);

        $supplier2 = Supplier::create([
            'name' => 'Premium Healthcare',
            'email' => 'sales@premhealth.com',
            'phone' => '+9876543210',
            'address' => '456 Health Ave',
            'city' => 'Los Angeles',
            'zip_code' => '90001',
            'contact_person' => 'Jane Smith',
        ]);

        // Create sample products
        Product::create([
            'name' => 'Amoxicillin 500mg',
            'sku' => 'AMX-500',
            'barcode' => '123456789',
            'price' => 5.99,
            'quantity' => 100,
            'expiry_date' => now()->addYears(2),
            'dosage_form' => 'Capsule',
            'category_id' => $antibiotics->id,
            'supplier_id' => $supplier1->id,
            'reorder_level' => 20,
            'description' => 'Broad-spectrum antibiotic',
        ]);

        Product::create([
            'name' => 'Paracetamol 500mg',
            'sku' => 'PARA-500',
            'barcode' => '987654321',
            'price' => 2.49,
            'quantity' => 200,
            'expiry_date' => now()->addYears(1),
            'dosage_form' => 'Tablet',
            'category_id' => $painRelief->id,
            'supplier_id' => $supplier2->id,
            'reorder_level' => 50,
            'description' => 'Pain reliever and fever reducer',
        ]);

        Product::create([
            'name' => 'Vitamin C 1000mg',
            'sku' => 'VITC-1000',
            'barcode' => '456789123',
            'price' => 8.99,
            'quantity' => 150,
            'expiry_date' => now()->addYears(3),
            'dosage_form' => 'Tablet',
            'category_id' => $vitamins->id,
            'supplier_id' => $supplier1->id,
            'reorder_level' => 30,
            'description' => 'Immune system booster',
        ]);

        // Create sample customers
        Customer::create([
            'name' => 'John Patient',
            'email' => 'john@email.com',
            'phone' => '+1234567890',
            'address' => '789 Patient St',
            'city' => 'New York',
            'zip_code' => '10002',
        ]);

        Customer::create([
            'name' => 'Sarah Johnson',
            'email' => 'sarah@email.com',
            'phone' => '+0987654321',
            'address' => '321 Health Ave',
            'city' => 'Boston',
            'zip_code' => '02101',
        ]);
    }
}

