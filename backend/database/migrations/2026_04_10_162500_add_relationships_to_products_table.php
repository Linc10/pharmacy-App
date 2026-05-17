<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->foreignId('category_id')->nullable()->after('category')->constrained('categories')->onDelete('set null');
            $table->foreignId('supplier_id')->nullable()->after('manufacturer')->constrained('suppliers')->onDelete('set null');
            $table->dropColumn('category');
            $table->dropColumn('manufacturer');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropConstrainedForeignId('category_id');
            $table->dropConstrainedForeignId('supplier_id');
            $table->string('category')->nullable();
            $table->string('manufacturer')->nullable();
        });
    }
};
