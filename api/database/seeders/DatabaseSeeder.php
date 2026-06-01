<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Category;
use App\Models\Product;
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
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        // Create cashier user
        User::create([
            'name' => 'Cashier',
            'email' => 'cashier@example.com',
            'password' => Hash::make('password'),
            'role' => 'cashier',
            'is_active' => true,
        ]);

        // Create warehouse user
        User::create([
            'name' => 'Warehouse',
            'email' => 'warehouse@example.com',
            'password' => Hash::make('password'),
            'role' => 'warehouse',
            'is_active' => true,
        ]);

        // Create categories
        $categories = [
            ['name' => 'Beverages', 'description' => 'Drinks and beverages'],
            ['name' => 'Groceries', 'description' => 'Daily grocery items'],
            ['name' => 'Dairy', 'description' => 'Milk and dairy products'],
            ['name' => 'Snacks', 'description' => 'Snacks and confectionery'],
            ['name' => 'Frozen Foods', 'description' => 'Frozen and chilled items'],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }

        // Create sample products
        $products = [
            ['category_id' => 1, 'name' => 'Coca Cola 500ml', 'sku' => 'COK500', 'barcode' => '5000112345600', 'price' => 2.50, 'cost' => 1.50, 'stock' => 100, 'image_path' => 'products/sample-1.jpg'],
            ['category_id' => 1, 'name' => 'Sprite 500ml', 'sku' => 'SPR500', 'barcode' => '5000112345601', 'price' => 2.50, 'cost' => 1.50, 'stock' => 80, 'image_path' => 'products/sample-2.jpg'],
            ['category_id' => 1, 'name' => 'Orange Juice 1L', 'sku' => 'OJ1000', 'barcode' => '5000112345602', 'price' => 4.00, 'cost' => 2.00, 'stock' => 50, 'image_path' => 'products/sample-3.jpg'],
            ['category_id' => 2, 'name' => 'Rice 10kg', 'sku' => 'RIC10', 'barcode' => '5000112345603', 'price' => 15.00, 'cost' => 10.00, 'stock' => 30, 'image_path' => 'products/sample-4.jpg'],
            ['category_id' => 2, 'name' => 'Oil 1L', 'sku' => 'OIL1L', 'barcode' => '5000112345604', 'price' => 8.00, 'cost' => 5.00, 'stock' => 40, 'image_path' => 'products/sample-5.jpg'],
            ['category_id' => 3, 'name' => 'Fresh Milk 1L', 'sku' => 'MIL1L', 'barcode' => '5000112345605', 'price' => 3.50, 'cost' => 2.00, 'stock' => 60, 'image_path' => 'products/sample-6.jpg'],
            ['category_id' => 3, 'name' => 'Butter 500g', 'sku' => 'BUT500', 'barcode' => '5000112345606', 'price' => 6.00, 'cost' => 3.50, 'stock' => 25, 'image_path' => 'products/sample-7.jpg'],
            ['category_id' => 4, 'name' => 'Potato Chips 100g', 'sku' => 'CHI100', 'barcode' => '5000112345607', 'price' => 1.50, 'cost' => 0.70, 'stock' => 150, 'image_path' => 'products/sample-8.jpg'],
            ['category_id' => 4, 'name' => 'Chocolate Bar', 'sku' => 'CHO100', 'barcode' => '5000112345608', 'price' => 2.00, 'cost' => 1.00, 'stock' => 120, 'image_path' => 'products/sample-9.jpg'],
            ['category_id' => 5, 'name' => 'Frozen Chicken 1kg', 'sku' => 'FRO_CH1', 'barcode' => '5000112345609', 'price' => 12.00, 'cost' => 7.00, 'stock' => 35, 'image_path' => 'products/sample-10.jpg'],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}
