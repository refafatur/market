<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;

class BarcodeImageService
{
    /**
     * Generate barcode image (SVG format) dari barcode string
     * Menggunakan CODE128 barcode encoding
     */
    public static function generateBarcodeImage(string $barcode): string
    {
        $svg = self::generateCode128Svg($barcode);
        return $svg;
    }

    /**
     * Generate CODE128 barcode dalam format SVG
     */
    private static function generateCode128Svg(string $barcode): string
    {
        // CODE128 encoding table
        $code128 = self::getCode128Table();
        
        // Encode barcode to CODE128
        $encoded = self::encodeCode128($barcode, $code128);
        
        if (!$encoded) {
            // Fallback ke simple barcode jika encoding gagal
            return self::generateSimpleBarcodeSvg($barcode);
        }

        // Generate SVG dari encoded pattern
        return self::drawSvgBarcode($encoded, $barcode);
    }

    /**
     * Generate simple barcode SVG (vertical lines)
     */
    private static function generateSimpleBarcodeSvg(string $barcode): string
    {
        $width = count($barcode) * 5;
        $height = 100;
        $margin = 10;
        
        $svg = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        $svg .= '<svg xmlns="http://www.w3.org/2000/svg" width="' . ($width + $margin * 2) . '" height="' . ($height + 30) . '" viewBox="0 0 ' . ($width + $margin * 2) . ' ' . ($height + 30) . '">' . "\n";
        $svg .= '<rect width="' . ($width + $margin * 2) . '" height="' . ($height + 30) . '" fill="white"/>' . "\n";
        
        // Generate bars
        $x = $margin;
        foreach (str_split($barcode) as $char) {
            $charCode = ord($char);
            $thickness = ($charCode % 7) + 2;
            $svg .= '<rect x="' . $x . '" y="10" width="' . $thickness . '" height="' . $height . '" fill="black"/>' . "\n";
            $x += $thickness + 1;
        }
        
        // Add text label
        $svg .= '<text x="' . (($width + $margin * 2) / 2) . '" y="' . ($height + 25) . '" font-family="monospace" font-size="12" text-anchor="middle">' . htmlspecialchars($barcode) . '</text>' . "\n";
        $svg .= '</svg>';
        
        return $svg;
    }

    /**
     * Get CODE128 table
     */
    private static function getCode128Table(): array
    {
        return [
            ' ' => '11011001100',
            '!' => '11001101100',
            '"' => '11001100110',
            '#' => '10010011000',
            '$' => '10010001100',
            '%' => '10001001100',
            '&' => '10011000010',
            "'" => '10011000100',
            '(' => '10011100100',
            ')' => '11001011000',
            '*' => '11001001100',
            '+' => '11011100100',
            ',' => '11001110010',
            '-' => '11001110100',
            '.' => '11101101110',
            '/' => '11101001100',
            '0' => '11100101100',
            '1' => '11100100110',
            '2' => '11101100100',
            '3' => '11100110100',
            '4' => '11100110010',
            '5' => '11011011000',
            '6' => '11011000110',
            '7' => '11000110110',
            '8' => '10100011000',
            '9' => '10001011000',
            ':' => '10001000110',
            ';' => '10110001000',
            '<' => '10001101000',
            '=' => '10001100010',
            '>' => '11010001000',
            '?' => '11000100010',
            '@' => '10110111000',
            'A' => '10110100110',
            'B' => '10011110000',
            'C' => '10011101000',
            'D' => '10011100010',
            'E' => '11001011100',
            'F' => '11001001110',
            'G' => '11011100010',
            'H' => '11001110010',
            'I' => '11101011100',
            'J' => '11100110110',
            'K' => '11100101110',
            'L' => '11010001110',
            'M' => '11001011110',
            'N' => '11011001110',
            'O' => '11011100110',
            'P' => '11011101100',
            'Q' => '11101101100',
            'R' => '11101100110',
            'S' => '11100101101',
            'T' => '11010011100',
            'U' => '11010011110',
            'V' => '11010111001',
            'W' => '11010001101',
            'X' => '11011101001',
            'Y' => '11011100101',
            'Z' => '11011101101',
        ];
    }

    /**
     * Encode barcode using CODE128
     */
    private static function encodeCode128(string $text, array $codeTable): string
    {
        $encoded = '';
        for ($i = 0; $i < strlen($text); $i++) {
            $char = $text[$i];
            if (isset($codeTable[$char])) {
                $encoded .= $codeTable[$char];
            }
        }
        return $encoded;
    }

    /**
     * Draw SVG barcode dari encoded pattern
     */
    private static function drawSvgBarcode(string $pattern, string $barcode): string
    {
        $barWidth = 2;
        $barHeight = 100;
        $margin = 10;
        
        $width = strlen($pattern) * $barWidth;
        $height = $barHeight + 40;
        
        $svg = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        $svg .= '<svg xmlns="http://www.w3.org/2000/svg" width="' . ($width + $margin * 2) . '" height="' . $height . '" viewBox="0 0 ' . ($width + $margin * 2) . ' ' . $height . '">' . "\n";
        $svg .= '<rect width="' . ($width + $margin * 2) . '" height="' . $height . '" fill="white"/>' . "\n";
        
        // Draw bars
        $x = $margin;
        for ($i = 0; $i < strlen($pattern); $i++) {
            if ($pattern[$i] == '1') {
                $svg .= '<rect x="' . $x . '" y="10" width="' . $barWidth . '" height="' . $barHeight . '" fill="black"/>' . "\n";
            }
            $x += $barWidth;
        }
        
        // Add text label
        $svg .= '<text x="' . (($width + $margin * 2) / 2) . '" y="' . ($barHeight + 30) . '" font-family="monospace" font-size="14" font-weight="bold" text-anchor="middle">' . htmlspecialchars($barcode) . '</text>' . "\n";
        $svg .= '</svg>';
        
        return $svg;
    }

    /**
     * Save barcode image to storage
     */
    public static function saveBarcodeImage(string $barcode, string $folderPath = 'barcodes'): string
    {
        $svg = self::generateBarcodeImage($barcode);
        $filename = $barcode . '.svg';
        $path = $folderPath . '/' . $filename;
        
        Storage::disk('public')->put($path, $svg);
        
        return $path;
    }

    /**
     * Delete barcode image dari storage
     */
    public static function deleteBarcodeImage(string $path): bool
    {
        if (Storage::disk('public')->exists($path)) {
            return Storage::disk('public')->delete($path);
        }
        return true;
    }
}
