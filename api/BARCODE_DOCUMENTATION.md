# Dokumentasi: Auto-Generate Barcode dengan Gambar

## Ringkasan Fitur

Fitur ini mengotomatisasi pembuatan barcode untuk produk warehouse dengan:

- ✅ Auto-generate barcode unik (tidak perlu manual input)
- ✅ Generate gambar barcode dalam format SVG
- ✅ Simpan gambar barcode ke storage
- ✅ Update barcode otomatis saat edit produk
- ✅ Hapus gambar barcode saat delete produk

---

## Perubahan yang Dilakukan

### 1. **Database Schema**

**File:** `database/migrations/2026_03_12_090632_add_barcode_image_path_to_products_table.php`

```php
Schema::table('products', function (Blueprint $table) {
    $table->string('barcode_image_path')->nullable()->after('barcode');
});
```

**Kolom baru:**

- `barcode_image_path`: Path ke file gambar barcode (SVG) di storage

---

### 2. **Services Baru**

#### A. `App\Services\BarcodeService`

**File:** `app/Services/BarcodeService.php`

Fungsi untuk generate barcode unik:

```php
// Format: YYYYMMDDHHMMSS + 6 karakter random
// Contoh: 202603121234567ABC123 (20 karakter)

BarcodeService::generateBarcode();        // Generate 1 barcode
BarcodeService::generateBarcodes(5);      // Generate 5 barcode
BarcodeService::isValidBarcode($barcode); // Validasi format
```

#### B. `App\Services\BarcodeImageService`

**File:** `app/Services/BarcodeImageService.php`

Fungsi untuk generate gambar barcode (SVG):

```php
// Generate SVG image dari barcode string
BarcodeImageService::generateBarcodeImage($barcode);

// Generate dan simpan SVG ke storage
BarcodeImageService::saveBarcodeImage($barcode, 'barcodes');

// Hapus barcode image dari storage
BarcodeImageService::deleteBarcodeImage($path);
```

**Fitur:**

- Generate SVG barcode dengan encoding CODE128
- Fallback ke simple barcode jika encoding gagal
- Include text label barcode di bawah gambar
- Simpan ke folder `storage/app/public/barcodes/`

---

### 3. **Model Updates**

**File:** `app/Models/Product.php`

```php
protected $fillable = [
    'category_id',
    'name',
    'sku',
    'description',
    'barcode',
    'barcode_image_path',  // ← Kolom baru
    'price',
    'cost',
    'stock',
    'image_path',
    'is_active',
];
```

---

### 4. **Controller Updates**

**File:** `app/Http/Controllers/ProductController.php`

#### A. Method `store()` - Buat Produk

```php
public function store(Request $request)
{
    // Validasi request
    // ...

    // 1️⃣ Auto-generate barcode jika tidak disediakan
    if (empty($validated['barcode'])) {
        $validated['barcode'] = BarcodeService::generateBarcode();
    }

    // 2️⃣ Generate dan simpan gambar barcode
    $barcodeImagePath = BarcodeImageService::saveBarcodeImage($validated['barcode']);
    $validated['barcode_image_path'] = $barcodeImagePath;

    // 3️⃣ Simpan produk ke database
    $product = Product::create($validated);

    return response()->json([...], 201);
}
```

**Alur:**

1. Input tidak perlu field `barcode` (otomatis di-generate)
2. Generate gambar barcode SVG
3. Simpan path ke database
4. Product siap dengan barcode dan gambarnya

#### B. Method `update()` - Edit Produk

```php
public function update(Request $request, Product $product)
{
    // Validasi request
    // ...

    $barcodeChanged = false;

    // 1️⃣ Jika barcode kosong → generate baru
    if (empty($validated['barcode'])) {
        if ($product->barcode_image_path) {
            BarcodeImageService::deleteBarcodeImage($product->barcode_image_path);
        }
        $validated['barcode'] = BarcodeService::generateBarcode();
        $barcodeChanged = true;
    }
    // 2️⃣ Jika barcode berubah → hapus gambar lama
    elseif ($validated['barcode'] !== $product->barcode) {
        if ($product->barcode_image_path) {
            BarcodeImageService::deleteBarcodeImage($product->barcode_image_path);
        }
        $barcodeChanged = true;
    }

    // 3️⃣ Generate gambar barcode baru jika ada perubahan
    if ($barcodeChanged) {
        $barcodeImagePath = BarcodeImageService::saveBarcodeImage($validated['barcode']);
        $validated['barcode_image_path'] = $barcodeImagePath;
    }

    // 4️⃣ Update produk
    $product->update($validated);

    return response()->json([...]);
}
```

**Alur:**

1. Support 2 skenario: barcode kosong atau barcode baru
2. Otomatis hapus gambar barcode lama
3. Generate gambar barcode baru
4. Simpan perubahan ke database

#### C. Method `destroy()` - Hapus Produk

```php
public function destroy(Product $product)
{
    // 1️⃣ Hapus product image
    if ($product->image_path) {
        Storage::disk('public')->delete($product->image_path);
    }

    // 2️⃣ Hapus barcode image
    if ($product->barcode_image_path) {
        BarcodeImageService::deleteBarcodeImage($product->barcode_image_path);
    }

    // 3️⃣ Hapus produk dari database
    $product->delete();

    return response()->json([...]);
}
```

---

## Penggunaan API

### 1. Create Produk (Otomatis Generate Barcode)

**POST** `/api/products`

```json
{
    "category_id": 1,
    "name": "Produk A",
    "sku": "SKU001",
    "barcode": null, // ← Bisa null, akan di-generate otomatis
    "description": "Deskripsi produk",
    "price": 50000,
    "cost": 30000,
    "stock": 100,
    "image": "<file>"
}
```

**Response:**

```json
{
    "message": "Product created successfully",
    "data": {
        "id": 1,
        "category_id": 1,
        "name": "Produk A",
        "sku": "SKU001",
        "barcode": "202603121234567ABC123",
        "barcode_image_path": "barcodes/202603121234567ABC123.svg",
        "description": "Deskripsi produk",
        "price": "50000.00",
        "cost": "30000.00",
        "stock": 100,
        "image_path": "products/...",
        "is_active": true,
        "created_at": "2026-03-12T...",
        "updated_at": "2026-03-12T..."
    }
}
```

---

### 2. Update Produk dengan Barcode Baru

**PUT** `/api/products/{id}`

```json
{
    "category_id": 1,
    "name": "Produk A Updated",
    "sku": "SKU001",
    "barcode": "", // ← Kosong = generate barcode baru
    "price": 55000,
    "stock": 95
}
```

**Yang terjadi:**

1. Barcode lama `202603121234567ABC123` dihapus
2. Gambar barcode lama di `storage/app/public/barcodes/202603121234567ABC123.svg` dihapus
3. Barcode baru di-generate, misal `202603121250000XYZ789`
4. Gambar barcode baru disimpan ke `storage/app/public/barcodes/202603121250000XYZ789.svg`

---

### 3. Delete Produk (Otomatis Hapus Barcode)

**DELETE** `/api/products/{id}`

**Yang terjadi:**

1. Produk image dihapus dari storage
2. Barcode image dihapus dari storage
3. Record produk dihapus dari database

---

## File Storage Struktur

```
storage/app/public/
├── products/
│   ├── products/XsB9kL0m.jpg    (product image)
│   └── ...
└── barcodes/
    ├── 202603121234567ABC123.svg  (barcode image)
    ├── 202603121250000XYZ789.svg
    └── ...
```

---

## Integrasi dengan Frontend

### Menampilkan Barcode Image

#### Cara 1: Direct Image URL

```html
<img src="/storage/barcodes/202603121234567ABC123.svg" alt="Barcode" />
```

#### Cara 2: Using jsbarcode Library (Recommended)

```html
<!-- Include library -->
<script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>

<!-- Generate barcode dari text -->
<svg id="barcode"></svg>
<script>
    JsBarcode("#barcode", "202603121234567ABC123", {
        format: "CODE128",
        width: 2,
        height: 100,
        displayValue: true,
    });
</script>
```

#### Cara 3: Image dari Backend SVG

```html
<!-- Get image dari backend -->
<img src="/storage/{{ product.barcode_image_path }}" alt="Barcode" />
```

---

## Testing

### Test Generate Barcode

```bash
php artisan tinker
```

```php
use App\Services\BarcodeService;

// Generated unique barcode
$barcode = BarcodeService::generateBarcode();
// "202603121234567ABC123"

// Validasi format
BarcodeService::isValidBarcode($barcode);
// true
```

### Test Generate Barcode Image

```php
use App\Services\BarcodeImageService;

// Generate SVG string
$svg = BarcodeImageService::generateBarcodeImage('202603121234567ABC123');

// Generate & Save ke storage
$path = BarcodeImageService::saveBarcodeImage('202603121234567ABC123');
// "barcodes/202603121234567ABC123.svg"

// Delete dari storage
BarcodeImageService::deleteBarcodeImage($path);
```

---

## Troubleshooting

### 1. Barcode Image tidak DisimpanOtomatis

✅ Pastikan folder `storage/app/public/barcodes/` ada dan writable

```bash
php artisan storage:link  # Link public storage
chmod -R 755 storage/      # Set permissions
mkdir -p storage/app/public/barcodes/
```

### 2. Cannot Generate Barcode Image

✅ Normal jika tidak punya GD extension - SVG barcode tetap generate
✅ Alternative: gunakan jsbarcode di frontend

### 3. Barcode Image File tidak Dihapus saat Delete

✅ Check permissions storage folder
✅ Verify path tersimpan dengan benar di database

---

## Catatan Penting

1. **Format Barcode**: `YYYYMMDDHHMMSSxxxxxx` (20 karakter)
    - 14 karakter dari timestamp
    - 6 karakter random

2. **Uniqueness**: Barcode guaranteed unique karena include timestamp precision sampai detik + random

3. **Barcode Image Format**: SVG (tidak butuh GD extension)
    - Support scannable barcode
    - Scalable tanpa quality loss

4. **Storage Path**: Relative ke `storage/app/public/` → Accessible via `/storage/` URL

5. **Backward Compatibility**: Field `barcode` tetap support manual input jika diperlukan

---

## Fitur Yang Bisa Ditambah di Masa Depan

1. Batch generate barcode untuk bulk product creation
2. Export/Download barcode image sebagai PDF
3. Print labels dengan barcode
4. Scan barcode untuk product lookup
5. Barcode format alternatives (EAN-13, UPC, Code39, dll)

---

**Last Updated:** 2026-03-12  
**Status:** ✅ Production Ready