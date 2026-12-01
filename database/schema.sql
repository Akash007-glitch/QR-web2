-- ================================================
-- QR Menu System Database Schema
-- ================================================
-- Created: 2026-02-11
-- Description: Multi-tenant restaurant QR menu system
-- ================================================

-- Enable UUID extension (PostgreSQL)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- TABLE: users (Restaurant Owners)
-- ================================================
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    subscription_plan VARCHAR(50) DEFAULT 'free' CHECK (subscription_plan IN ('free', 'basic', 'premium', 'enterprise')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for users table
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_subscription ON users(subscription_plan);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

-- ================================================
-- TABLE: restaurants
-- ================================================
CREATE TABLE restaurants (
    restaurant_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    restaurant_name VARCHAR(255) NOT NULL,
    tagline VARCHAR(500),
    logo_url VARCHAR(500),
    phone VARCHAR(20),
    address TEXT,
    theme_color VARCHAR(7) DEFAULT '#FF6B35', -- Hex color code
    custom_domain VARCHAR(255) UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Key Constraints
    CONSTRAINT fk_restaurant_user FOREIGN KEY (user_id) 
        REFERENCES users(user_id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- Indexes for restaurants table
CREATE INDEX idx_restaurants_user_id ON restaurants(user_id);
CREATE INDEX idx_restaurants_is_active ON restaurants(is_active);
CREATE INDEX idx_restaurants_custom_domain ON restaurants(custom_domain);
CREATE INDEX idx_restaurants_created_at ON restaurants(created_at DESC);

-- ================================================
-- TABLE: menus
-- ================================================
CREATE TABLE menus (
    menu_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL,
    menu_name VARCHAR(255) NOT NULL,
    menu_type VARCHAR(50) DEFAULT 'all_day' CHECK (menu_type IN ('breakfast', 'lunch', 'dinner', 'all_day', 'drinks', 'desserts')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Key Constraints
    CONSTRAINT fk_menu_restaurant FOREIGN KEY (restaurant_id) 
        REFERENCES restaurants(restaurant_id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- Indexes for menus table
CREATE INDEX idx_menus_restaurant_id ON menus(restaurant_id);
CREATE INDEX idx_menus_is_active ON menus(is_active);
CREATE INDEX idx_menus_type ON menus(menu_type);

-- ================================================
-- TABLE: categories
-- ================================================
CREATE TABLE categories (
    category_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    menu_id UUID NOT NULL,
    category_name VARCHAR(255) NOT NULL,
    display_order INTEGER DEFAULT 0,
    icon_emoji VARCHAR(10) DEFAULT '🍽️',
    is_visible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Key Constraints
    CONSTRAINT fk_category_menu FOREIGN KEY (menu_id) 
        REFERENCES menus(menu_id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- Indexes for categories table
CREATE INDEX idx_categories_menu_id ON categories(menu_id);
CREATE INDEX idx_categories_display_order ON categories(display_order ASC);
CREATE INDEX idx_categories_is_visible ON categories(is_visible);

-- ================================================
-- TABLE: menu_items
-- ================================================
CREATE TABLE menu_items (
    item_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    image_url VARCHAR(500),
    allergens JSONB DEFAULT '[]', -- Array of allergen strings
    dietary_tags JSONB DEFAULT '[]', -- Array: ['vegan', 'vegetarian', 'gluten-free', etc.]
    is_available BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Key Constraints
    CONSTRAINT fk_item_category FOREIGN KEY (category_id) 
        REFERENCES categories(category_id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- Indexes for menu_items table
CREATE INDEX idx_items_category_id ON menu_items(category_id);
CREATE INDEX idx_items_is_available ON menu_items(is_available);
CREATE INDEX idx_items_is_featured ON menu_items(is_featured);
CREATE INDEX idx_items_display_order ON menu_items(display_order ASC);
CREATE INDEX idx_items_price ON menu_items(price);
CREATE INDEX idx_items_dietary_tags ON menu_items USING GIN (dietary_tags); -- GIN index for JSONB

-- ================================================
-- TABLE: qr_codes
-- ================================================
CREATE TABLE qr_codes (
    qr_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL,
    qr_code_url VARCHAR(500) NOT NULL,
    table_number VARCHAR(50),
    unique_slug VARCHAR(100) UNIQUE NOT NULL,
    scan_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Key Constraints
    CONSTRAINT fk_qr_restaurant FOREIGN KEY (restaurant_id) 
        REFERENCES restaurants(restaurant_id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- Indexes for qr_codes table
CREATE INDEX idx_qr_restaurant_id ON qr_codes(restaurant_id);
CREATE INDEX idx_qr_unique_slug ON qr_codes(unique_slug);
CREATE INDEX idx_qr_table_number ON qr_codes(table_number);
CREATE INDEX idx_qr_scan_count ON qr_codes(scan_count DESC);

-- ================================================
-- TABLE: analytics
-- ================================================
CREATE TABLE analytics (
    scan_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    qr_id UUID NOT NULL,
    scanned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    device_type VARCHAR(50), -- 'mobile', 'tablet', 'desktop'
    location_data JSONB, -- Store lat/long, city, country, etc.
    user_agent TEXT,
    ip_address VARCHAR(45), -- IPv4 or IPv6
    
    -- Foreign Key Constraints
    CONSTRAINT fk_analytics_qr FOREIGN KEY (qr_id) 
        REFERENCES qr_codes(qr_id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- Indexes for analytics table
CREATE INDEX idx_analytics_qr_id ON analytics(qr_id);
CREATE INDEX idx_analytics_scanned_at ON analytics(scanned_at DESC);
CREATE INDEX idx_analytics_device_type ON analytics(device_type);
CREATE INDEX idx_analytics_location ON analytics USING GIN (location_data); -- GIN index for JSONB

-- ================================================
-- TRIGGERS: Auto-update updated_at timestamp
-- ================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to users table
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to menu_items table
CREATE TRIGGER update_menu_items_updated_at 
    BEFORE UPDATE ON menu_items 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- ================================================
-- VIEWS: Useful queries
-- ================================================

-- View: Full menu with categories and items
CREATE VIEW v_full_menu AS
SELECT 
    r.restaurant_id,
    r.restaurant_name,
    m.menu_id,
    m.menu_name,
    m.menu_type,
    c.category_id,
    c.category_name,
    c.icon_emoji,
    c.display_order AS category_order,
    i.item_id,
    i.item_name,
    i.description,
    i.price,
    i.image_url,
    i.allergens,
    i.dietary_tags,
    i.is_available,
    i.is_featured,
    i.display_order AS item_order
FROM restaurants r
JOIN menus m ON r.restaurant_id = m.restaurant_id
JOIN categories c ON m.menu_id = c.menu_id
JOIN menu_items i ON c.category_id = i.category_id
WHERE r.is_active = TRUE 
    AND m.is_active = TRUE 
    AND c.is_visible = TRUE
ORDER BY c.display_order, i.display_order;

-- View: QR Code analytics summary
CREATE VIEW v_qr_analytics AS
SELECT 
    qr.qr_id,
    qr.restaurant_id,
    qr.table_number,
    qr.unique_slug,
    qr.scan_count,
    COUNT(a.scan_id) AS total_scans,
    COUNT(DISTINCT DATE(a.scanned_at)) AS days_active,
    MAX(a.scanned_at) AS last_scan_at,
    COUNT(CASE WHEN a.device_type = 'mobile' THEN 1 END) AS mobile_scans,
    COUNT(CASE WHEN a.device_type = 'tablet' THEN 1 END) AS tablet_scans,
    COUNT(CASE WHEN a.device_type = 'desktop' THEN 1 END) AS desktop_scans
FROM qr_codes qr
LEFT JOIN analytics a ON qr.qr_id = a.qr_id
GROUP BY qr.qr_id, qr.restaurant_id, qr.table_number, qr.unique_slug, qr.scan_count;

-- ================================================
-- SAMPLE DATA (Optional - for testing)
-- ================================================

-- Insert sample user
INSERT INTO users (email, password_hash, full_name, phone, subscription_plan)
VALUES ('demo@restaurant.com', 'hashed_password_here', 'Demo Restaurant Owner', '+1234567890', 'premium');

-- Note: Additional sample data can be added for testing purposes
