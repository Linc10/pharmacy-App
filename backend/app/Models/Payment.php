<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'user_id',
        'amount',
        'payment_method',
        'receipt_number',
        'notes',
        'status'
    ];

    protected $casts = [
        'amount' => 'decimal:2'
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function receipt()
    {
        return $this->hasOne(Receipt::class);
    }

    /**
     * Generate receipt number
     */
    public static function generateReceiptNumber()
    {
        $lastPayment = self::latest('id')->first();
        $lastNumber = $lastPayment ? intval(substr($lastPayment->receipt_number, 4)) : 0;
        return 'RCP' . str_pad($lastNumber + 1, 6, '0', STR_PAD_LEFT);
    }
}