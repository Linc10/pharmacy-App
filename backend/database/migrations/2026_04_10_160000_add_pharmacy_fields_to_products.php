<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('products', function (Blueprint $table) {
            $table->string('sku')->unique()->after('name');
            $table->string('barcode')->unique()->nullable()->after('sku');
            $table->date('expiry_date')->nullable()->after('quantity');
            $table->string('dosage_form')->nullable()->after('expiry_date');
            $table->string('manufacturer')->nullable()->after('dosage_form');
            $table->string('category')->nullable()->after('manufacturer');
            $table->integer('reorder_level')->default(10)->after('category');
            $table->text('description')->nullable()->after('reorder_level');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn(['sku', 'barcode', 'expiry_date', 'dosage_form', 'manufacturer', 'category', 'reorder_level', 'description']);
        });
    }
};
