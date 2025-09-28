# 🍽️ Restaurant Management System

A complete restaurant management solution built with Express.js, MySQL, HTML, CSS, and JavaScript. This system provides comprehensive functionality for managing restaurant operations including orders, tables, menu, inventory, and reporting.

## ✨ Features

### 🏪 **Core Management**
- **Dashboard**: Real-time overview of restaurant operations
- **Order Management**: Create, track, and manage customer orders
- **Table Management**: Monitor table availability and capacity
- **Menu Management**: Add, edit, and organize menu items by category
- **Inventory Management**: Track stock levels with low-stock alerts
- **Reports & Analytics**: Daily sales reports and inventory status

### 🔧 **Technical Features**
- **RESTful API**: Complete backend API with Express.js
- **Database**: MySQL with proper relationships and constraints
- **Real-time Updates**: Dynamic frontend with live data
- **Responsive Design**: Mobile-friendly interface
- **Data Persistence**: All data stored in MySQL database
- **Sample Data**: Pre-loaded with realistic sample data

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Installation

1. **Clone or Download the Project**
   ```bash
   git clone <your-repo-url>
   cd restaurant-management-system
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Database**
   - Create a MySQL database
   - Update `.env` file with your database credentials:
   ```
   DB_HOST=localhost
   DB_USER=your_username
   DB_PASSWORD=your_password
   DB_NAME=restaurant_db
   ```

4. **Start the Application**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

5. **Access the Application**
   Open your browser and go to: `http://localhost:5000`

## 📁 Project Structure

```
restaurant-management-system/
├── server.js              # Main Express.js server
├── public/
│   └── index.html         # Frontend application
├── package.json           # Node.js dependencies
├── .env                   # Environment variables
├── .gitignore            # Git ignore rules
└── README.md             # This file
```

## 🎯 API Endpoints

### Tables
- `GET /api/tables` - Get all tables
- `POST /api/tables` - Create new table
- `PUT /api/tables/:id` - Update table
- `DELETE /api/tables/:id` - Delete table

### Menu Items
- `GET /api/menu` - Get all menu items
- `POST /api/menu` - Create menu item
- `PUT /api/menu/:id` - Update menu item
- `DELETE /api/menu/:id` - Remove menu item

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get specific order
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id/status` - Update order status
- `DELETE /api/orders/:id` - Delete order

### Inventory
- `GET /api/inventory` - Get inventory items
- `POST /api/inventory` - Add inventory item
- `PUT /api/inventory/:id` - Update inventory
- `DELETE /api/inventory/:id` - Delete inventory item

### Reports
- `GET /api/reports/daily-sales` - Daily sales report
- `GET /api/reports/inventory-status` - Inventory status report
- `GET /api/dashboard/summary` - Dashboard summary

## 🗄️ Database Schema

### Tables Structure
- **tables**: Restaurant table information
- **menu_items**: Menu items with categories and prices
- **orders**: Customer orders with status tracking
- **order_items**: Individual items within orders
- **inventory**: Stock management with suppliers
- **reservations**: Table reservations (future feature)

## 🎨 Frontend Features

- **Modern UI**: Clean, professional design with animations
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Real-time Updates**: Live data refresh without page reload
- **Interactive Forms**: User-friendly forms with validation
- **Status Indicators**: Visual status badges and alerts
- **Data Filtering**: Filter orders, menu items by various criteria

## 🔧 Configuration

### Environment Variables
Create a `.env` file with the following variables:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=restaurant_db
PORT=5000
NODE_ENV=development
```

### Database Setup
The application automatically creates the database schema on first run. Sample data is inserted if tables are empty.

## 🚀 Deployment

### Production Deployment
1. Set `NODE_ENV=production` in your environment
2. Update database credentials for production
3. Run `npm start`

### Docker Deployment (Optional)
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🔍 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify MySQL is running
   - Check database credentials in `.env`
   - Ensure database exists or can be created

2. **Port Already in Use**
   - Change PORT in `.env` file
   - Kill process using the port: `lsof -ti:5000 | xargs kill`

3. **CORS Issues**
   - Ensure frontend and backend URLs match
   - Check CORS configuration in server.js

## 🛠️ Development

### Adding New Features
1. **Backend**: Add routes in `server.js`
2. **Database**: Update schema in the initialization function
3. **Frontend**: Add UI components and API calls

### Code Structure
- **server.js**: All backend logic and API endpoints
- **public/index.html**: Complete frontend application
- Modular design allows easy extension

## 📊 Sample Data

The system comes pre-loaded with:
- 5 sample tables with different capacities
- 12 sample menu items across all categories
- 8 sample inventory items with suppliers
- Realistic pricing and descriptions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License. See LICENSE file for details.

## 🆘 Support

For support or questions:
- Check the troubleshooting section
- Review API documentation
- Create an issue in the repository

## 🔮 Future Enhancements

- [ ] Employee management
- [ ] Customer loyalty program
- [ ] Online ordering integration
- [ ] Payment processing
- [ ] Advanced analytics
- [ ] Mobile app
- [ ] Multi-location support
- [ ] Recipe management

---

**Built with ❤️ for restaurant owners and managers**

---