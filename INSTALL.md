# Quick Installation Guide

## API Installation (Laravel + MySQL)

### Step 1: Install Dependencies

```bash
cd api
composer install
```

### Step 2: Configure Environment

```bash
cp .env.example .env
php artisan key:generate
```

Update `.env` file with your database credentials:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=supermarket
DB_USERNAME=root
DB_PASSWORD=
```

### Step 3: Create Database

```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE supermarket;
EXIT;
```

### Step 4: Run Migrations and Seeders

```bash
php artisan migrate
php artisan db:seed
```

This will create all tables and seed test data:

- **Admin Account**: admin@example.com / password
- **Cashier Account**: cashier@example.com / password
- **Warehouse Account**: warehouse@example.com / password
- **5 Categories**
- **10 Products**

### Step 5: Link Storage (for image uploads)

```bash
php artisan storage:link
```

### Step 6: Start Development Server

```bash
php artisan serve
```

API will be available at `http://localhost:8000`

---

## Web Installation (Next.js)

### Step 1: Install Dependencies

```bash
cd web
npm install
```

### Step 2: Configure Environment

Create or update `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

### Step 3: Start Development Server

```bash
npm run dev
```

Web will be available at `http://localhost:3000`

### Step 4: Login

Use any of the test credentials to login:

- Email: admin@example.com
- Password: password

---

## Verify Everything Works

### Test API Endpoints

```bash
# Get all categories
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8000/api/categories

# Get all products
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8000/api/products

# Get all transactions
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8000/api/transactions
```

### Test Web Application

1. Open http://localhost:3000 in your browser
2. Login with admin@example.com / password
3. Navigate through dashboard, products, categories, transactions, and users

---

## Troubleshooting

### Database Connection Error

- Ensure MySQL is running
- Check database credentials in .env
- Verify database name exists

### Port Already in Use

```bash
# Change port for Laravel
php artisan serve --port=8001

# Change port for Next.js
npm run dev -- -p 3001
```

### CORS Issues

Ensure API URL is correct in Web `.env.local`

### Image Upload Failing

Ensure storage directory is writable:

```bash
chmod -R 755 storage/
php artisan storage:link
```

### Dependencies Installation Issues

```bash
# For Laravel
composer update

# For Web
npm install --legacy-peer-deps
```

---

## Next: Install Mobile App

The Flutter mobile app can be installed following similar steps in the `mobile/` folder.

See `SETUP.md` for comprehensive project documentation.
