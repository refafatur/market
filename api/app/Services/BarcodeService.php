<?php

namespace App\Services;

use Illuminate\Support\Str;

class BarcodeService
{
    /**
     * Generate unique barcode
     * Format: YYYYMMDDHHMMSS + 6 random characters
     * Example: 202603121234567ABC123
     */
    public static function generateBarcode(): string
    {
        // Format: timestamp (14 chars) + random (6 chars) = 20 chars total
        $timestamp = date('YmdHis');
        $random = Str::random(6);
        
        return $timestamp . strtoupper($random);
    }

    /**
     * Generate multiple barcodes
     */
    public static function generateBarcodes(int $count = 1): array
    {
        $barcodes = [];
        for ($i = 0; $i < $count; $i++) {
            $barcodes[] = self::generateBarcode();
        }
        return $barcodes;
    }

    /**
     * Validate barcode format
     */
    public static function isValidBarcode(string $barcode): bool
    {
        // Barcode harus 20 karakter
        return strlen($barcode) === 20 && ctype_alnum($barcode);
    }
}
