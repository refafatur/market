# Supermarket Management System

Sistem manajemen supermarket lengkap dengan web admin, mobile customer app, dan RESTful API.

**Stack:**

- **Backend**: Laravel 11 + MySQL + Sanctum
- **Web Admin**: Next.js 16 + React + TypeScript + Tailwind CSS
- **Mobile**: Flutter

---

## Setup Guide

### 1. API (Laravel) Setup

#### Prerequisites

- PHP 8.2+
- MySQL 8.0+
- Composer

#### Installation

```bash
cd api

# Install dependencies
composer install

# Create .env file
cp .env.example .env

# Generate app key
php artisan key:generate

# Configure database in .env
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=supermarket
# DB_USERNAME=root
# DB_PASSWORD=

# Run migrations
php artisan migrate

# Create admin user (optional)
php artisan tinker
# User::create(['name' => 'Admin', 'email' => 'admin@example.com', 'password' => bcrypt('password'), 'role' => 'admin', 'is_active' => true])

# Start development server
php artisan serve
```

The API will be available at `http://localhost:8000`

#### API Collections

**Authentication**

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout (requires auth)
- `GET /api/auth/profile` - Get current user profile (requires auth)

**Categories**

- `GET /api/categories` - List all categories
- `POST /api/categories` - Create category
- `GET /api/categories/{id}` - Get category details
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category

**Products**

- `GET /api/products` - List all products (supports pagination, search, category filter)
- `POST /api/products` - Create product (supports image upload)
- `GET /api/products/{id}` - Get product details
- `PUT /api/products/{id}` - Update product (supports image upload)
- `DELETE /api/products/{id}` - Delete product
- `GET /api/products/barcode/{barcode}` - Get product by barcode

**Transactions**

- `GET /api/transactions` - List all transactions (with filters)
- `POST /api/transactions` - Create transaction
- `GET /api/transactions/{id}` - Get transaction details
- `GET /api/transactions/report/sales` - Get sales report

**Users (Admin only)**

- `GET /api/users` - List all users
- `POST /api/users` - Create user
- `GET /api/users/{id}` - Get user details
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user
- `POST /api/users/{id}/change-password` - Change password

---

### 2. Web (Next.js) Setup

#### Prerequisites

- Node.js 18+
- npm or yarn

#### Installation

```bash
cd web

# Install dependencies
npm install

# Update .env.local with API URL
# NEXT_PUBLIC_API_URL=http://localhost:8000/api

# Start development server
npm run dev
```

The web application will be available at `http://localhost:3000`

#### Demo Credentials

- **Email**: admin@example.com
- **Password**: password

#### Features

**Admin Dashboard**

- View dashboard statistics
- Manage products (CRUD, image upload)
- Manage categories
- View transactions & sales reports
- Manage users

**Cashier Dashboard**

- View products
- Create transactions
- View transaction history

**Warehouse Dashboard**

- View inventory
- Manage stock levels

---

### 3. Database Schema

#### Users Table

Columns: id, name, email, password, role (admin/cashier/warehouse), is_active, timestamps

#### Categories Table

Columns: id, name, description, timestamps

#### Products Table

Columns: id, category_id, name, sku, barcode, description, price, cost, stock, image_path, is_active, timestamps

#### Transactions Table

Columns: id, user_id, reference_number, type (sale/return), customer_name, customer_phone, subtotal, tax, discount, total, payment_method, status, notes, timestamps

#### Transaction Items Table

Columns: id, transaction_id, product_id, quantity, unit_price, discount, subtotal, timestamps

#### Inventory Movements Table

Columns: id, product_id, user_id, type (in/out), quantity, reference_type, reference_id, notes, timestamps

---

## Project Structure

### API Structure

```
api/
├── app/
│   ├── Http/Controllers/
│   │   ├── AuthController.php
│   │   ├── CategoryController.php
│   │   ├── ProductController.php
│   │   ├── TransactionController.php
│   │   └── UserController.php
│   ├── Http/Middleware/
│   │   └── AdminMiddleware.php
│   └── Models/
│       ├── User.php
│       ├── Category.php
│       ├── Product.php
│       ├── Transaction.php
│       ├── TransactionItem.php
│       └── InventoryMovement.php
├── routes/
│   └── api.php
├── database/
│   ├── migrations/
│   └── factories/
└── bootstrap/
    └── app.php
```

### Web Structure

```
web/
├── app/
│   ├── dashboard/
│   │   ├── page.tsx
│   │   ├── products/page.tsx
│   │   ├── categories/page.tsx
│   │   ├── transactions/page.tsx
│   │   ├── users/page.tsx
│   │   └── layout.tsx
│   ├── login/page.tsx
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── Sidebar.tsx
│   ├── ProtectedRoute.tsx
│   ├── ProductModal.tsx
│   └── ...
├── lib/
│   ├── api.ts
│   └── auth-store.ts
└── public/
```

---

## Features

### 1. Authentication & Authorization

- JWT token-based authentication using Laravel Sanctum
- Role-based access control (Admin, Cashier, Warehouse)
- Persistent sessions with local storage

### 2. Product Management

- CRUD operations for products
- Image upload support
- Barcode scanning integration
- Stock tracking

### 3. Transaction Management

- Point of Sale (POS) functionality
- Multiple payment methods (cash, card, transfer)
- Transaction history & reporting
- Automatic inventory updates

### 4. User Management (Admin)

- Create, read, update, delete users
- Role assignment
- Account activation/deactivation
- Password management

### 5. Inventory Management

- Real-time stock updates
- Inventory movement tracking
- Stock adjustment

---

## API Authentication

All protected endpoints require Bearer token in Authorization header:

```
Authorization: Bearer {token}
```

Tokens are obtained via login endpoint and stored client-side.

---

## Next Steps

1. **Mobile App Setup** (Flutter)
   - Implement customer-facing mobile app
   - Product browsing & cart
   - Order placement
   - Order tracking

2. **Advanced Features**
   - Barcode scanning for products
   - Multi-location support
   - Advanced reporting & analytics
   - Payment gateway integration
   - Email notifications
   - SMS alerts

3. **DevOps**
   - Docker containerization
   - CI/CD pipeline
   - Cloud deployment
   - Database backups

---

## Troubleshooting

### CORS Issues

Ensure Laravel `CORS` middleware is configured properly in `config/cors.php`

### Authentication Failing

Check that tokens are valid and haven't expired. Re-login if necessary.

### Image Upload Issues

Ensure `storage/app/public` directory is writable and symlinked:

```bash
php artisan storage:link
```

---

## Support

For issues or questions, refer to:

- Laravel Documentation: https://laravel.com/docs
- Next.js Documentation: https://nextjs.org/docs
- Flutter Documentation: https://flutter.dev/docs
