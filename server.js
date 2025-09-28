const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'restaurant_user',
    password: process.env.DB_PASSWORD || 'StrongP@ssw0rd',
    database: process.env.DB_NAME || 'restaurant_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Database initialization
async function initializeDatabase() {
    try {
        const connection = await pool.getConnection();
        
        // Create database if not exists
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
        await connection.query(`USE ${dbConfig.database}`);
        
        // Create tables
        await connection.query(`
            CREATE TABLE IF NOT EXISTS tables (
                id INT AUTO_INCREMENT PRIMARY KEY,
                table_number INT NOT NULL UNIQUE,
                capacity INT NOT NULL,
                location VARCHAR(100) NOT NULL,
                status ENUM('available', 'occupied', 'reserved') DEFAULT 'available',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        
        await connection.query(`
            CREATE TABLE IF NOT EXISTS menu_items (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(200) NOT NULL,
                category ENUM('appetizer', 'main', 'dessert', 'beverage') NOT NULL,
                price DECIMAL(10, 2) NOT NULL,
                description TEXT,
                is_available BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        
        await connection.query(`
            CREATE TABLE IF NOT EXISTS orders (
                id INT AUTO_INCREMENT PRIMARY KEY,
                table_id INT,
                order_number VARCHAR(50) NOT NULL UNIQUE,
                total_amount DECIMAL(10, 2) NOT NULL,
                status ENUM('pending', 'preparing', 'ready', 'served', 'completed', 'cancelled') DEFAULT 'pending',
                customer_name VARCHAR(100),
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (table_id) REFERENCES tables(id)
            )
        `);
        
        await connection.query(`
            CREATE TABLE IF NOT EXISTS order_items (
                id INT AUTO_INCREMENT PRIMARY KEY,
                order_id INT NOT NULL,
                menu_item_id INT NOT NULL,
                quantity INT NOT NULL,
                unit_price DECIMAL(10, 2) NOT NULL,
                subtotal DECIMAL(10, 2) NOT NULL,
                special_instructions TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
                FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
            )
        `);
        
        await connection.query(`
            CREATE TABLE IF NOT EXISTS inventory (
                id INT AUTO_INCREMENT PRIMARY KEY,
                item_name VARCHAR(200) NOT NULL,
                quantity DECIMAL(10, 2) NOT NULL,
                unit VARCHAR(50) NOT NULL,
                min_stock_level DECIMAL(10, 2) NOT NULL,
                cost_per_unit DECIMAL(10, 2) DEFAULT 0.00,
                supplier VARCHAR(200),
                last_restocked TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        
        await connection.query(`
            CREATE TABLE IF NOT EXISTS reservations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                customer_name VARCHAR(100) NOT NULL,
                customer_phone VARCHAR(20),
                customer_email VARCHAR(100),
                table_id INT,
                party_size INT NOT NULL,
                reservation_date DATE NOT NULL,
                reservation_time TIME NOT NULL,
                status ENUM('confirmed', 'seated', 'completed', 'cancelled') DEFAULT 'confirmed',
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (table_id) REFERENCES tables(id)
            )
        `);
        
        // Insert sample data if tables are empty
        const [existingTables] = await connection.query('SELECT COUNT(*) as count FROM tables');
        if (existingTables[0].count === 0) {
            await insertSampleData(connection);
        }
        
        connection.release();
        console.log('Database initialized successfully');
        
    } catch (error) {
        console.error('Error initializing database:', error);
        process.exit(1);
    }
}

async function insertSampleData(connection) {
    try {
        // Sample tables
        await connection.query(`
            INSERT INTO tables (table_number, capacity, location) VALUES 
            (1, 2, 'Window Side'),
            (2, 4, 'Center Hall'),
            (3, 6, 'Corner Booth'),
            (4, 2, 'Bar Area'),
            (5, 8, 'Private Room')
        `);
        
        // Sample menu items
        await connection.query(`
            INSERT INTO menu_items (name, category, price, description) VALUES 
            ('Caesar Salad', 'appetizer', 12.99, 'Fresh romaine lettuce with homemade caesar dressing, croutons, and parmesan'),
            ('Buffalo Wings', 'appetizer', 14.99, 'Spicy buffalo wings served with celery sticks and blue cheese dip'),
            ('Grilled Salmon', 'main', 26.99, 'Atlantic salmon grilled to perfection with lemon herb butter'),
            ('Beef Tenderloin', 'main', 34.99, 'Premium beef tenderloin with garlic mashed potatoes and seasonal vegetables'),
            ('Margherita Pizza', 'main', 18.99, 'Classic pizza with fresh tomatoes, mozzarella, and basil'),
            ('Chicken Parmesan', 'main', 22.99, 'Breaded chicken breast topped with marinara and melted cheese'),
            ('Chocolate Lava Cake', 'dessert', 9.99, 'Warm chocolate cake with molten center, served with vanilla ice cream'),
            ('Tiramisu', 'dessert', 8.99, 'Classic Italian dessert with coffee-soaked ladyfingers and mascarpone'),
            ('Fresh Coffee', 'beverage', 3.99, 'Freshly brewed premium coffee beans'),
            ('House Wine', 'beverage', 7.99, 'Selection of red or white house wines'),
            ('Craft Beer', 'beverage', 5.99, 'Local craft beer selection'),
            ('Soft Drinks', 'beverage', 2.99, 'Coke, Pepsi, Sprite, Orange juice')
        `);
        
        // Sample inventory items
        await connection.query(`
            INSERT INTO inventory (item_name, quantity, unit, min_stock_level, cost_per_unit, supplier) VALUES 
            ('Salmon Fillets', 25.0, 'lbs', 5.0, 12.50, 'Fresh Catch Seafood'),
            ('Beef Tenderloin', 20.0, 'lbs', 3.0, 25.00, 'Premium Meats Co'),
            ('Romaine Lettuce', 50.0, 'heads', 10.0, 2.50, 'Green Valley Farms'),
            ('Tomatoes', 30.0, 'lbs', 8.0, 3.00, 'Green Valley Farms'),
            ('Mozzarella Cheese', 15.0, 'lbs', 3.0, 6.00, 'Dairy Fresh'),
            ('Chicken Breast', 40.0, 'lbs', 10.0, 4.50, 'Farm Fresh Poultry'),
            ('Coffee Beans', 10.0, 'lbs', 2.0, 8.00, 'Roaster\'s Choice'),
            ('Wine Bottles', 48.0, 'bottles', 12.0, 15.00, 'Valley Vineyards')
        `);
        
        console.log('Sample data inserted successfully');
        
    } catch (error) {
        console.error('Error inserting sample data:', error);
    }
}

// API Routes

// Tables Routes
app.get('/api/tables', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM tables ORDER BY table_number');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch tables' });
    }
});

app.post('/api/tables', async (req, res) => {
    try {
        const { table_number, capacity, location } = req.body;
        const [result] = await pool.query(
            'INSERT INTO tables (table_number, capacity, location) VALUES (?, ?, ?)',
            [table_number, capacity, location]
        );
        res.status(201).json({ id: result.insertId, message: 'Table created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create table' });
    }
});

app.put('/api/tables/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { table_number, capacity, location, status } = req.body;
        await pool.query(
            'UPDATE tables SET table_number = ?, capacity = ?, location = ?, status = ? WHERE id = ?',
            [table_number, capacity, location, status, id]
        );
        res.json({ message: 'Table updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update table' });
    }
});

app.delete('/api/tables/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM tables WHERE id = ?', [id]);
        res.json({ message: 'Table deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete table' });
    }
});

// Menu Items Routes
app.get('/api/menu', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM menu_items WHERE is_available = TRUE ORDER BY category, name');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch menu items' });
    }
});

app.post('/api/menu', async (req, res) => {
    try {
        const { name, category, price, description } = req.body;
        const [result] = await pool.query(
            'INSERT INTO menu_items (name, category, price, description) VALUES (?, ?, ?, ?)',
            [name, category, price, description]
        );
        res.status(201).json({ id: result.insertId, message: 'Menu item created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create menu item' });
    }
});

app.put('/api/menu/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, category, price, description, is_available } = req.body;
        await pool.query(
            'UPDATE menu_items SET name = ?, category = ?, price = ?, description = ?, is_available = ? WHERE id = ?',
            [name, category, price, description, is_available, id]
        );
        res.json({ message: 'Menu item updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update menu item' });
    }
});

app.delete('/api/menu/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('UPDATE menu_items SET is_available = FALSE WHERE id = ?', [id]);
        res.json({ message: 'Menu item removed successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to remove menu item' });
    }
});

// Orders Routes
app.get('/api/orders', async (req, res) => {
    try {
        const [orders] = await pool.query(`
            SELECT o.*, t.table_number, t.location,
            COUNT(oi.id) as item_count
            FROM orders o
            LEFT JOIN tables t ON o.table_id = t.id
            LEFT JOIN order_items oi ON o.id = oi.order_id
            GROUP BY o.id
            ORDER BY o.created_at DESC
        `);
        res.json(orders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

app.get('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [orders] = await pool.query(`
            SELECT o.*, t.table_number, t.location
            FROM orders o
            LEFT JOIN tables t ON o.table_id = t.id
            WHERE o.id = ?
        `, [id]);
        
        if (orders.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }
        
        const [items] = await pool.query(`
            SELECT oi.*, mi.name as item_name, mi.category
            FROM order_items oi
            JOIN menu_items mi ON oi.menu_item_id = mi.id
            WHERE oi.order_id = ?
        `, [id]);
        
        res.json({ ...orders[0], items });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch order details' });
    }
});

app.post('/api/orders', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        
        const { table_id, customer_name, notes, items } = req.body;
        
        // Generate order number
        const orderNumber = 'ORD' + Date.now();
        
        // Calculate total
        const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);
        
        // Insert order
        const [orderResult] = await connection.query(
            'INSERT INTO orders (table_id, order_number, total_amount, customer_name, notes) VALUES (?, ?, ?, ?, ?)',
            [table_id, orderNumber, totalAmount, customer_name, notes]
        );
        
        const orderId = orderResult.insertId;
        
        // Insert order items
        for (const item of items) {
            const subtotal = item.quantity * item.unit_price;
            await connection.query(
                'INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, subtotal, special_instructions) VALUES (?, ?, ?, ?, ?, ?)',
                [orderId, item.menu_item_id, item.quantity, item.unit_price, subtotal, item.special_instructions || '']
            );
        }
        
        // Update table status
        if (table_id) {
            await connection.query('UPDATE tables SET status = ? WHERE id = ?', ['occupied', table_id]);
        }
        
        await connection.commit();
        res.status(201).json({ id: orderId, order_number: orderNumber, message: 'Order created successfully' });
        
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ error: 'Failed to create order' });
    } finally {
        connection.release();
    }
});

app.put('/api/orders/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
        
        // If order is completed, free up the table
        if (status === 'completed') {
            await pool.query(`
                UPDATE tables t 
                JOIN orders o ON t.id = o.table_id 
                SET t.status = 'available' 
                WHERE o.id = ?
            `, [id]);
        }
        
        res.json({ message: 'Order status updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update order status' });
    }
});

app.delete('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM orders WHERE id = ?', [id]);
        res.json({ message: 'Order deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete order' });
    }
});

// Inventory Routes
app.get('/api/inventory', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM inventory ORDER BY item_name');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch inventory' });
    }
});

app.post('/api/inventory', async (req, res) => {
    try {
        const { item_name, quantity, unit, min_stock_level, cost_per_unit, supplier } = req.body;
        const [result] = await pool.query(
            'INSERT INTO inventory (item_name, quantity, unit, min_stock_level, cost_per_unit, supplier) VALUES (?, ?, ?, ?, ?, ?)',
            [item_name, quantity, unit, min_stock_level, cost_per_unit, supplier]
        );
        res.status(201).json({ id: result.insertId, message: 'Inventory item created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create inventory item' });
    }
});

app.put('/api/inventory/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { item_name, quantity, unit, min_stock_level, cost_per_unit, supplier } = req.body;
        await pool.query(
            'UPDATE inventory SET item_name = ?, quantity = ?, unit = ?, min_stock_level = ?, cost_per_unit = ?, supplier = ? WHERE id = ?',
            [item_name, quantity, unit, min_stock_level, cost_per_unit, supplier, id]
        );
        res.json({ message: 'Inventory item updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update inventory item' });
    }
});

app.delete('/api/inventory/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM inventory WHERE id = ?', [id]);
        res.json({ message: 'Inventory item deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete inventory item' });
    }
});

// Reports Routes
app.get('/api/reports/daily-sales', async (req, res) => {
    try {
        const { date } = req.query;
        const targetDate = date || new Date().toISOString().split('T')[0];
        
        const [salesData] = await pool.query(`
            SELECT 
                COUNT(*) as total_orders,
                COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders,
                SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END) as total_revenue,
                AVG(CASE WHEN status = 'completed' THEN total_amount ELSE NULL END) as avg_order_value
            FROM orders 
            WHERE DATE(created_at) = ?
        `, [targetDate]);
        
        const [popularItems] = await pool.query(`
            SELECT 
                mi.name,
                SUM(oi.quantity) as total_quantity,
                SUM(oi.subtotal) as total_revenue
            FROM order_items oi
            JOIN menu_items mi ON oi.menu_item_id = mi.id
            JOIN orders o ON oi.order_id = o.id
            WHERE DATE(o.created_at) = ? AND o.status = 'completed'
            GROUP BY mi.id, mi.name
            ORDER BY total_quantity DESC
            LIMIT 5
        `, [targetDate]);
        
        res.json({
            date: targetDate,
            summary: salesData[0],
            popular_items: popularItems
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate daily sales report' });
    }
});

app.get('/api/reports/inventory-status', async (req, res) => {
    try {
        const [inventoryData] = await pool.query(`
            SELECT 
                *,
                CASE 
                    WHEN quantity <= min_stock_level THEN 'Low Stock'
                    WHEN quantity <= (min_stock_level * 1.5) THEN 'Warning'
                    ELSE 'In Stock'
                END as stock_status
            FROM inventory
            ORDER BY 
                CASE 
                    WHEN quantity <= min_stock_level THEN 1
                    WHEN quantity <= (min_stock_level * 1.5) THEN 2
                    ELSE 3
                END,
                item_name
        `);
        
        const lowStockItems = inventoryData.filter(item => item.stock_status === 'Low Stock');
        const warningItems = inventoryData.filter(item => item.stock_status === 'Warning');
        
        res.json({
            total_items: inventoryData.length,
            low_stock_count: lowStockItems.length,
            warning_count: warningItems.length,
            items: inventoryData,
            alerts: {
                low_stock: lowStockItems,
                warning: warningItems
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate inventory report' });
    }
});

// Dashboard summary
app.get('/api/dashboard/summary', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        const [orderStats] = await pool.query(`
            SELECT 
                COUNT(*) as total_orders,
                SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END) as total_revenue
            FROM orders 
            WHERE DATE(created_at) = ?
        `, [today]);
        
        const [tableStats] = await pool.query(`
            SELECT 
                COUNT(*) as total_tables,
                COUNT(CASE WHEN status = 'available' THEN 1 END) as available_tables
            FROM tables
        `);
        
        const [menuStats] = await pool.query(`
            SELECT COUNT(*) as total_menu_items
            FROM menu_items 
            WHERE is_available = TRUE
        `);
        
        const [inventoryAlerts] = await pool.query(`
            SELECT COUNT(*) as low_stock_items
            FROM inventory 
            WHERE quantity <= min_stock_level
        `);
        
        res.json({
            today_orders: orderStats[0].total_orders,
            today_revenue: parseFloat(orderStats[0].total_revenue) || 0,
            total_tables: tableStats[0].total_tables,
            available_tables: tableStats[0].available_tables,
            menu_items: menuStats[0].total_menu_items,
            low_stock_alerts: inventoryAlerts[0].low_stock_items
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch dashboard summary' });
    }
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Initialize database and start server
initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`🍽️  Restaurant Management System Server running on port ${PORT}`);
        console.log(`🌐 Access the application at: http://localhost:${PORT}`);
    });
});

module.exports = app;