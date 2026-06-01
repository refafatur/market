# API Testing Guide

## Base URL

`http://localhost:8000/api`

## Authentication

### 1. Login to Get Token

**POST** `/auth/login`

```json
{
  "email": "admin@example.com",
  "password": "password"
}
```

**Response:**

```json
{
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Admin",
      "email": "admin@example.com",
      "role": "admin",
      "is_active": true
    },
    "token": "eyJhbGc..."
  }
}
```

**Save the token for subsequent requests.**

### 2. Get Current User Profile

**GET** `/auth/profile`

- **Headers**: `Authorization: Bearer {token}`

### 3. Logout

**POST** `/auth/logout`

- **Headers**: `Authorization: Bearer {token}`

---

## Categories

### 1. List Categories

**GET** `/categories`

- **Headers**: `Authorization: Bearer {token}`

### 2. Create Category

**POST** `/categories`

- **Headers**: `Authorization: Bearer {token}`
- **Content-Type**: `application/json`

```json
{
  "name": "Fresh Produce",
  "description": "Fresh fruits and vegetables"
}
```

### 3. Update Category

**PUT** `/categories/{id}`

- **Headers**: `Authorization: Bearer {token}`

```json
{
  "name": "Fresh Produce Updated",
  "description": "Updated description"
}
```

### 4. Delete Category

**DELETE** `/categories/{id}`

- **Headers**: `Authorization: Bearer {token}`

---

## Products

### 1. List Products

**GET** `/products`

- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `page=1` - Pagination
  - `per_page=15` - Items per page
  - `search=coca` - Search by name/barcode/sku
  - `category_id=1` - Filter by category
  - `is_active=1` - Filter active/inactive

### 2. Create Product

**POST** `/products`

- **Headers**: `Authorization: Bearer {token}`
- **Content-Type**: `multipart/form-data`

```
category_id: 1
name: Coca Cola 500ml
sku: COK500
barcode: 5000112345600
description: Refreshing cola drink
price: 2.50
cost: 1.50
stock: 100
image: (file)
```

### 3. Update Product

**PUT** `/products/{id}`

- **Headers**: `Authorization: Bearer {token}`
- **Content-Type**: `multipart/form-data`
- Same fields as create, image is optional

### 4. Get Single Product

**GET** `/products/{id}`

- **Headers**: `Authorization: Bearer {token}`

### 5. Delete Product

**DELETE** `/products/{id}`

- **Headers**: `Authorization: Bearer {token}`

### 6. Get Product by Barcode

**GET** `/products/barcode/{barcode}`

- **Headers**: `Authorization: Bearer {token}`

---

## Transactions

### 1. List Transactions

**GET** `/transactions`

- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `page=1`
  - `per_page=15`
  - `status=completed` (pending, completed, cancelled)
  - `date_from=2024-01-01`
  - `date_to=2024-12-31`

### 2. Create Transaction

**POST** `/transactions`

- **Headers**: `Authorization: Bearer {token}`
- **Content-Type**: `application/json`

```json
{
  "customer_name": "John Doe",
  "customer_phone": "1234567890",
  "payment_method": "cash",
  "discount": 0,
  "tax": 0,
  "notes": "Walk-in customer",
  "items": [
    {
      "product_id": 1,
      "quantity": 2,
      "unit_price": 2.5,
      "discount": 0
    },
    {
      "product_id": 2,
      "quantity": 1,
      "unit_price": 15.0,
      "discount": 2.5
    }
  ]
}
```

**Response:**

```json
{
  "message": "Transaction created successfully",
  "data": {
    "id": 1,
    "reference_number": "TRX-20240101120000-1234",
    "total": 32.50,
    "status": "completed",
    "items": [...]
  }
}
```

### 3. Get Transaction Details

**GET** `/transactions/{id}`

- **Headers**: `Authorization: Bearer {token}`

### 4. Sales Report

**GET** `/transactions/report/sales`

- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `date_from=2024-01-01`
  - `date_to=2024-12-31`

---

## Users (Admin Only)

### 1. List Users

**GET** `/users`

- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `page=1`
  - `per_page=15`
  - `role=admin` (admin, cashier, warehouse)
  - `is_active=1` (1 or 0)

### 2. Create User

**POST** `/users`

- **Headers**: `Authorization: Bearer {token}`

```json
{
  "name": "New Cashier",
  "email": "newcashier@example.com",
  "password": "securepassword",
  "role": "cashier"
}
```

### 3. Update User

**PUT** `/users/{id}`

- **Headers**: `Authorization: Bearer {token}`

```json
{
  "name": "Updated Name",
  "email": "updated@example.com",
  "role": "warehouse",
  "is_active": true
}
```

### 4. Delete User

**DELETE** `/users/{id}`

- **Headers**: `Authorization: Bearer {token}`

### 5. Change Password

**POST** `/users/{id}/change-password`

- **Headers**: `Authorization: Bearer {token}`

```json
{
  "current_password": "oldpassword",
  "new_password": "newpass123"
}
```

---

## HTTP Status Codes

| Code | Meaning                                 |
| ---- | --------------------------------------- |
| 200  | OK - Request successful                 |
| 201  | Created - Resource created              |
| 400  | Bad Request - Invalid data              |
| 401  | Unauthorized - Missing or invalid token |
| 403  | Forbidden - Insufficient permissions    |
| 404  | Not Found - Resource not found          |
| 422  | Unprocessable Entity - Validation error |
| 500  | Server Error                            |

---

## Error Response Format

```json
{
  "message": "Error message",
  "errors": {
    "field": ["Validation error message"]
  }
}
```

---

## Testing with cURL

### Get Token

```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'
```

### List Products

```bash
curl -X GET http://localhost:8000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create Transaction

```bash
curl -X POST http://localhost:8000/api/transactions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name":"John",
    "payment_method":"cash",
    "items":[
      {"product_id":1,"quantity":2,"unit_price":2.50,"discount":0}
    ]
  }'
```

---

## Testing with Postman

1. Create a new Postman collection
2. Add the base URL: `http://localhost:8000/api`
3. Create a Login request to get the token
4. Set Authorization header globally: `Authorization: Bearer {{token}}`
5. Test each endpoint

---

## Rate Limiting

Currently no rate limiting is implemented. You can add middleware in `app/Http/Middleware/` if needed.

## API Documentation

Full API documentation will be generated with:

```bash
php artisan scribe:generate
```

This creates auto-generated API docs at `/docs`
