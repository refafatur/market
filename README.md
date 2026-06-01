# Supermarket Management System

A complete supermarket management platform with web admin dashboard, mobile customer app, and comprehensive RESTful API.

**Project Status**: ✅ Complete (API & Web), 🔄 In Progress (Mobile)

---

## 📁 Project Structure

```
market/
├── api/                          # Laravel API Backend
│   ├── app/Http/Controllers/     # API Controllers
│   ├── app/Models/               # Database Models
│   ├── database/migrations/      # Database Migrations
│   ├── routes/api.php            # API Routes
│   └── composer.json             # PHP Dependencies
│
├── web/                          # Next.js Admin Dashboard
│   ├── app/                      # Next.js Pages & Layouts
│   ├── components/               # React Components
│   ├── lib/                      # Utilities & Stores
│   └── package.json              # JavaScript Dependencies
│
├── mobile/                       # Flutter Mobile App (Coming Soon)
│   ├── lib/                      # Flutter Source Code
│   └── pubspec.yaml              # Flutter Dependencies
│
├── SETUP.md                      # Comprehensive Setup Guide
├── INSTALL.md                    # Quick Installation Steps
├── API_TESTING.md                # API Endpoints & Testing
├── WEB_FEATURES.md               # Web App Features Guide
└── README.md                     # This File
```

---

## 🎯 Features

### ✅ API (Laravel)

- **Authentication**: JWT tokens using Laravel Sanctum
- **Database**: MySQL with comprehensive migrations
- **Models**: User, Category, Product, Transaction, TransactionItem, InventoryMovement
- **Controllers**: Full CRUD for all resources
- **Image Upload**: Product image storage
- **Inventory Tracking**: Product stock management
- **Sales Reporting**: Transaction analytics
- **Role-Based Access**: Admin, Cashier, Warehouse roles

### ✅ Web Admin (Next.js)

- **Dashboard**: Overview statistics
- **Product Management**: CRUD with image upload
- **Category Management**: Organization of products
- **Transaction Management**: Sales tracking and reporting
- **User Management**: Staff account administration (Admin only)
- **Authentication**: Secure JWT login
- **Responsive Design**: Mobile-friendly interface
- **Protected Routes**: Role-based access control

### 🔄 Mobile App (Flutter)

- Coming Soon - Customer-facing app for product browsing and ordering

---

## 🚀 Quick Start

### Prerequisites

- PHP 8.2+ (for Laravel)
- Node.js 18+ (for Next.js)
- MySQL 8.0+

### Installation

**1. Clone & Setup**

```bash
# Navigate to project root
cd market

# Setup API
cd api
composer install
cp .env.example .env
php artisan key:generate
# Update DB credentials in .env
php artisan migrate --seed
php artisan serve

# Setup Web (in new terminal)
cd web
npm install
# Update NEXT_PUBLIC_API_URL in .env.local if needed
npm run dev
```

**2. Access Applications**

- **API**: http://localhost:8000
- **Web Dashboard**: http://localhost:3000

**3. Login Credentials**

- **Email**: admin@example.com
- **Password**: password

**Full installation guide**: See [INSTALL.md](./INSTALL.md)

---

## 📚 Documentation

| Document                             | Purpose                                    |
| ------------------------------------ | ------------------------------------------ |
| [SETUP.md](./SETUP.md)               | Comprehensive project setup & architecture |
| [INSTALL.md](./INSTALL.md)           | Step-by-step installation instructions     |
| [API_TESTING.md](./API_TESTING.md)   | API endpoints & testing with examples      |
| [WEB_FEATURES.md](./WEB_FEATURES.md) | Web application features & usage           |

---

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login & get token
- `POST /api/auth/logout` - Logout (requires auth)
- `GET /api/auth/profile` - Get current user

### Resources

- `GET/POST /api/categories` - Category management
- `GET/POST /api/products` - Product management
- `GET/POST /api/transactions` - Transaction management
- `GET/POST /api/users` - User management (admin only)

**Full API documentation**: See [API_TESTING.md](./API_TESTING.md)

---

## 🎨 Tech Stack

### Backend

- **Framework**: Laravel 12
- **Database**: MySQL 8.0
- **Authentication**: Laravel Sanctum
- **Storage**: Local file storage
- **Server**: PHP 8.2+

### Frontend

- **Framework**: Next.js 16
- **UI Library**: React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Icons**: Lucide React

### Mobile (Upcoming)

- **Framework**: Flutter
- **Language**: Dart
- **State Management**: Provider/Riverpod
- **HTTP**: Dio

---

## 🗄️ Database Schema

### Users

- id, name, email, password, role, is_active, timestamps

### Categories

- id, name, description, timestamps

### Products

- id, category_id, name, sku, barcode, description, price, cost, stock, image_path, is_active, timestamps

### Transactions

- id, user_id, reference_number, type, customer_name, customer_phone, subtotal, tax, discount, total, payment_method, status, notes, timestamps

### Transaction Items

- id, transaction_id, product_id, quantity, unit_price, discount, subtotal, timestamps

### Inventory Movements

- id, product_id, user_id, type, quantity, reference_type, reference_id, notes, timestamps

---

## 🔐 Security Features

- ✅ JWT Authentication with Sanctum
- ✅ CORS Configuration
- ✅ Role-Based Access Control (RBAC)
- ✅ Protected API Routes
- ✅ Secure Password Hashing
- ✅ Protected File Uploads
- ✅ CSRF Protection on Forms
- ✅ Database Validation

---

## 📊 Sample Data

The system includes seed data:

- **3 User Accounts**: Admin, Cashier, Warehouse
- **5 Categories**: Beverages, Groceries, Dairy, Snacks, Frozen Foods
- **10 Products**: Various items with prices and stock levels

---

## 🛠️ Configuration

### API (.env)

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=supermarket
DB_USERNAME=root
DB_PASSWORD=
APP_URL=http://localhost:8000
APP_DEBUG=true
```

### Web (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

---

## 🧪 Testing

### API Testing

```bash
# Test with cURL
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'
```

Use Postman collection or see [API_TESTING.md](./API_TESTING.md) for comprehensive tests.

### Web Testing

1. Navigate to http://localhost:3000
2. Try different user roles (Admin, Cashier, Warehouse)
3. Create/edit/delete resources
4. Test responsive design on mobile

---

## 📱 User Roles

### Admin

- Full system access
- User management
- Settings configuration
- Complete audit trail
- System reports

### Cashier

- Add products to inventory
- Create transactions
- View transaction history
- Basic product lookup

### Warehouse

- Inventory management
- Stock adjustments
- Warehouse operations
- Stock reports

---

## 🚧 Known Limitations

- Mobile app not yet implemented
- Barcode scanning requires mobile integration
- No email notifications
- No SMS alerts
- Single location support
- No multi-currency support

---

## 📈 Roadmap

### Phase 2 (Mobile App)

- [ ] Flutter mobile app setup
- [ ] Customer product browsing
- [ ] Shopping cart functionality
- [ ] Order placement
- [ ] Order tracking

### Phase 3 (Advanced Features)

- [ ] Barcode scanner integration
- [ ] Real-time notifications
- [ ] Advanced reporting/analytics
- [ ] Payment gateway integration
- [ ] Email receipt system
- [ ] Customer loyalty program

### Phase 4 (Enterprise)

- [ ] Multi-location support
- [ ] Multi-currency support
- [ ] Advanced permission system
- [ ] Audit logging
- [ ] Data export/import
- [ ] API rate limiting

---

## 🤝 Contributing

To add features or fix bugs:

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit pull request

---

## 📝 License

This project is proprietary. All rights reserved.

---

## 🤔 Troubleshooting

### API Connection Issues

```bash
# Check if Laravel is running
curl http://localhost:8000/api/health

# Check database connection
php artisan tinker
DB::connection()->getPdo()
```

### Web Login Issues

1. Verify API URL in .env.local
2. Check browser console for errors
3. Clear localStorage: `localStorage.clear()`
4. Verify credentials in database

### Database Issues

```bash
# Reset everything
php artisan migrate:fresh --seed

# Check migrations
php artisan migrate:status
```

---

## 📞 Support

For issues:

1. Check relevant documentation files
2. Review console/terminal for error messages
3. Verify configuration files
4. Check database connectivity

---

## ✨ Key Highlights

- **Complete System**: API + Web Admin + Mobile Ready
- **Production Ready**: Error handling, validation, security
- **Well Documented**: 4 comprehensive guides
- **Scalable Architecture**: Modular design for future enhancement
- **User-Friendly**: Intuitive UI with responsive design
- **Secure**: JWT auth, RBAC, input validation
- **Tested**: Seed data included for immediate testing

---

**Happy managing your supermarket!** 🛒📦
