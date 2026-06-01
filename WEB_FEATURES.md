# Web Application Features & Usage Guide

## Overview

The web application is built with Next.js 16 and provides an admin/staff dashboard for managing the supermarket.

**URL**: `http://localhost:3000`

---

## Authentication

### Login

1. Navigate to `http://localhost:3000`
2. Auto-redirects to login if not authenticated
3. Enter credentials:
   - **Admin**: admin@example.com / password
   - **Cashier**: cashier@example.com / password
   - **Warehouse**: warehouse@example.com / password

### Features

- JWT token stored in localStorage
- Auto-logout on token expiration
- Session persistence across page reloads
- Unauthorized access redirects to login

---

## Dashboard (`/dashboard`)

### Overview

- **Admin**: Full access to all modules
- **Cashier**: Dashboard, Products, Transactions
- **Warehouse**: Dashboard, Products

### Statistics

- Total Sales (sum of all transactions)
- Total Transactions (count)
- Total Products (inventory count)
- Total Users (admin only)

### Quick Navigation

- Left sidebar menu for main sections
- Mobile-responsive hamburger menu
- User profile display with logout button

---

## Products Management (`/dashboard/products`)

### Features

- **List Products**: Paginated table view
- **Search**: Real-time search by name, SKU, barcode
- **Create**: Add new products with image upload
- **Edit**: Update product details
- **Delete**: Remove products from inventory
- **Image Upload**: Store product images on server

### Product Fields

- Category (dropdown)
- Product Name
- SKU (Stock Keeping Unit)
- Barcode
- Description (optional)
- Price
- Cost Price (margin calculation)
- Stock Quantity
- Image (optional, JPEG/PNG/GIF, max 2MB)

### Table View

- Sortable columns
- Status indicator (stock levels)
- Action buttons (Edit/Delete)
- Responsive grid layout

---

## Categories Management (`/dashboard/categories`)

### Features

- **List**: View all categories
- **Create**: Add new category
- **Edit**: Update category name and description
- **Delete**: Remove category

### Fields

- Name (required, unique)
- Description (optional)

### Workflow

1. Click "Add Category" button
2. Fill category details
3. Save or Cancel
4. Edit inline from table
5. Delete with confirmation

---

## Transactions (`/dashboard/transactions`)

### Features

- **List All Transactions**: View all sales with filters
- **Filter by Status**: Completed, Pending, Cancelled
- **Date Range Filter**: Filter by transaction date
- **View Details**: Click eye icon for transaction details
- **Payment Method**: Cash, Card, Transfer
- **Cashier Info**: See who processed the transaction

### Transaction Table Columns

- Reference Number (TRX-YYYYMMDDHHMMSS-XXXX)
- Customer Name (if provided)
- Total Amount
- Payment Method
- Status (badge)
- Cashier Name
- Actions

### Transaction Details Modal

- Reference number
- Status
- Customer info
- Payment method
- Cashier name
- Total amount
- Item breakdown

### Access Control

- **Cashier**: Can view in real-time
- **Admin**: Full audit trail
- **Warehouse**: Read-only (product availability reference)

---

## Users Management (`/dashboard/users`)

### Access

- **Admin Only** - Restricted to admin role

### Features

- **List Users**: View all staff accounts
- **Create**: Add new user with role assignment
- **Edit**: Update user details and role
- **Delete**: Remove user (cannot delete own account)
- **Filter**: By role or status

### User Fields

- Name
- Email
- Password (new users only)
- Role (Admin, Cashier, Warehouse)
- Active Status (toggle)

### User Roles

- **Admin**: Full system access, user management
- **Cashier**: Transaction creation, product view
- **Warehouse**: Inventory management, stock adjustment

### Security

- Cannot self-delete
- Password not shown in list
- Email uniqueness enforced
- Account deactivation without deletion

---

## Navigation & Layout

### Sidebar Menu

| Item         | Admin | Cashier | Warehouse |
| ------------ | ----- | ------- | --------- |
| Dashboard    | ✓     | ✓       | ✓         |
| Products     | ✓     | ✓       | ✓         |
| Categories   | ✓     | ✓       | ✓         |
| Transactions | ✓     | ✓       | ✗         |
| Users        | ✓     | ✗       | ✗         |

### Top Navigation

- Logo/Brand
- Mobile menu toggle
- Responsive design

### Footer

- User info and logout button
- Quick access to profile

---

## Modals & Dialogs

### Product Modal

- Full product form
- Image file input
- Validation feedback
- Save/Cancel buttons
- Modal overlay with close button

### Category Modal

- Simple form
- Name and description fields
- Save/Cancel buttons

### User Modal

- User creation/editing form
- Role selection
- Active status toggle
- Password field (create only)

### Transaction Details

- Read-only display
- Item list
- Transaction summary
- Close button

---

## Error Handling

### Types

- **Network Errors**: Display error message
- **Validation Errors**: Show field-level messages
- **Authorization**: Auto-redirect to login
- **Server Errors**: Display alert with retry option

### Display

- Red alert boxes with error icon
- Toast notifications (optional enhancement)
- Form field validation messages

---

## Search & Filter

### Product Search

- Real-time as you type
- Searches: Name, SKU, Barcode
- Case-insensitive
- Results update instantly

### Transaction Filter

- Status buttons (All, Completed, Pending, Cancelled)
- Quick toggle filters
- Can be combined with date range

### User Filter

- By Role dropdown
- By Status (Active/Inactive)

---

## Responsive Design

### Breakpoints

- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

### Mobile Features

- Hamburger menu (sidebar)
- Touch-friendly buttons
- Stacked layouts
- Readable text sizes
- Full-width tables (horizontal scroll)

---

## Performance

### Optimizations

- Lazy loading of components
- API pagination (15 items default)
- Image optimization
- CSS-in-JS (Tailwind)
- Client-side state management (Zustand)

### Best Practices

- Debounced search
- Confirmation dialogs for destructive actions
- Loading states
- Error boundaries

---

## Accessibility

### Features

- Semantic HTML
- ARIA labels on buttons
- Keyboard navigation
- Color contrast compliance
- Focus indicators
- Form labels associated

---

## Keyboard Shortcuts (Future Enhancement)

| Shortcut | Action          |
| -------- | --------------- |
| Ctrl+K   | Search products |
| Ctrl+N   | New transaction |
| Ctrl+Q   | Logout          |
| Esc      | Close modals    |

---

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Troubleshooting

### Login Not Working

1. Verify API is running (http://localhost:8000)
2. Check .env.local for correct API URL
3. Clear localStorage and retry

### Images Not Uploading

1. Check Laravel storage is linked
2. Verify file size < 2MB
3. Ensure supported format (JPEG/PNG/GIF)

### Sidebar Not Showing

1. Refresh page
2. Check browser console for errors
3. Verify authentication token is valid

### Data Not Loading

1. Check Network tab in DevTools
2. Verify API endpoints are available
3. Check Authorization header is being sent

---

## Future Enhancements

- [ ] Real-time notifications
- [ ] Advanced reporting & charts
- [ ] Barcode scanner integration
- [ ] Bulk product import/export
- [ ] Inventory alerts
- [ ] Dark mode
- [ ] Multi-language support
- [ ] Email receipts
- [ ] Customer loyalty points
- [ ] Discount management
