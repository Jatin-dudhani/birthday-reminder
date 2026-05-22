# Birthday Reminder - Admin Panel

A comprehensive admin panel for managing the Birthday Reminder application.

## Features

### 🎯 Dashboard
- Real-time system statistics
- User growth analytics
- Notification performance metrics
- System health monitoring
- Recent activity tracking

### 👥 User Management
- View all registered users
- User status management (Active/Inactive/Suspended)
- Search and filter users
- User activity monitoring
- Contact management overview

### 📊 Analytics
- User growth trends
- Notification success rates
- Platform usage statistics
- Performance metrics
- Export capabilities

### 🔧 System Settings
- General configuration
- Notification settings
- Security policies
- API rate limiting
- Backup management

### 🔐 Security Features
- Admin authentication
- Role-based access control
- Session management
- Security monitoring
- Audit logging

## Getting Started

### Prerequisites
- Node.js 16+ 
- React 18+
- Material-UI 5+
- Recharts for analytics

### Installation

1. The admin panel is already integrated into the main client application
2. Navigate to `/admin/login` to access the admin panel
3. Use the demo credentials:
   - Email: `admin@birthdayreminder.com`
   - Password: `admin123`

### Project Structure

```
client/src/admin/
├── components/
│   └── AdminLayout.js          # Main admin layout with navigation
├── pages/
│   ├── AdminLogin.js           # Admin authentication
│   ├── AdminDashboard.js       # Main dashboard with stats
│   ├── UsersManagement.js      # User management interface
│   ├── Analytics.js            # Analytics and reporting
│   └── AdminSettings.js        # System configuration
├── services/
│   └── adminAPI.js             # Admin API services
├── AdminRoutes.js              # Admin routing configuration
└── index.js                    # Admin module exports
```

## Admin Panel Pages

### 1. Dashboard (`/admin/dashboard`)
- **Overview**: System-wide statistics and metrics
- **Features**: 
  - Total users, active users, contacts count
  - Birthdays today counter
  - User growth charts
  - Notification method distribution
  - Recent activity feed
  - System status indicators

### 2. Users Management (`/admin/users`)
- **Overview**: Comprehensive user management
- **Features**:
  - User listing with pagination
  - Search by name/email
  - Filter by status (Active/Inactive/Suspended)
  - User actions (Edit/Activate/Suspend/Delete)
  - User statistics cards
  - Bulk operations

### 3. Analytics (`/admin/analytics`)
- **Overview**: Detailed analytics and insights
- **Features**:
  - User growth trends
  - Notification performance
  - Platform usage breakdown
  - Top active users
  - System performance metrics
  - Exportable reports

### 4. Settings (`/admin/settings`)
- **Overview**: System configuration management
- **Features**:
  - General site settings
  - Notification preferences
  - Security policies
  - API configuration
  - Backup management
  - System maintenance mode

## API Integration

The admin panel uses dedicated API endpoints:

```javascript
// Example usage
import { adminUsersAPI, adminDashboardAPI } from './admin/services/adminAPI';

// Get dashboard stats
const stats = await adminDashboardAPI.getStats();

// Get users with filters
const users = await adminUsersAPI.getUsers({
  page: 1,
  limit: 10,
  status: 'active'
});
```

## Security

### Authentication
- Separate admin authentication system
- JWT-based token authentication
- Session timeout management
- Secure admin routes

### Authorization
- Role-based access control
- Permission checking
- Protected admin routes
- Admin-only functionality

### Data Protection
- Input validation
- XSS protection
- CSRF protection
- Secure API endpoints

## Development

### Adding New Admin Pages

1. Create a new component in `admin/pages/`
2. Add the route to `AdminRoutes.js`
3. Update the navigation in `AdminLayout.js`
4. Add corresponding API services if needed

### Customizing the Dashboard

1. Modify `AdminDashboard.js` for layout changes
2. Update chart configurations in Analytics components
3. Add new metric cards as needed
4. Customize color themes and styling

### API Integration

1. Add new API functions to `adminAPI.js`
2. Use the admin axios instance for requests
3. Handle authentication and errors properly
4. Follow the existing patterns for consistency

## Technologies Used

- **React 18** - Frontend framework
- **Material-UI 5** - UI component library
- **Recharts** - Charts and data visualization
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Day.js** - Date manipulation

## Demo Credentials

For testing the admin panel:

```
Email: admin@birthdayreminder.com
Password: admin123
```

## Screenshots

### Dashboard
- System overview with key metrics
- Real-time charts and graphs
- Recent activity monitoring

### User Management
- Comprehensive user listing
- Advanced filtering and search
- User action management

### Analytics
- Detailed performance insights
- Interactive charts and reports
- Data export capabilities

## Future Enhancements

- [ ] Real-time notifications
- [ ] Advanced reporting
- [ ] System logs viewer
- [ ] Email template editor
- [ ] Webhook management
- [ ] API documentation
- [ ] Mobile responsive improvements
- [ ] Dark theme support

## Support

For admin panel issues or questions:
1. Check the console for error messages
2. Verify admin credentials
3. Ensure proper API connectivity
4. Review browser compatibility

---

**Note**: This admin panel is designed for administrative users only. Regular users should use the main application interface.
