/**
 * TypeScript Types for QR Menu System Database
 * Auto-generated from database schema
 */

// ================================================
// ENUMS
// ================================================

export type SubscriptionPlan = 'free' | 'basic' | 'premium' | 'enterprise';

export type MenuType = 'breakfast' | 'lunch' | 'dinner' | 'all_day' | 'drinks' | 'desserts';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';

// ================================================
// TABLE TYPES
// ================================================

export interface User {
    user_id: string;
    email: string;
    password_hash: string;
    full_name: string;
    phone: string | null;
    subscription_plan: SubscriptionPlan;
    created_at: Date;
    updated_at: Date;
}

export interface Restaurant {
    restaurant_id: string;
    user_id: string;
    restaurant_name: string;
    tagline: string | null;
    logo_url: string | null;
    phone: string | null;
    address: string | null;
    theme_color: string;
    custom_domain: string | null;
    is_active: boolean;
    created_at: Date;
}

export interface Menu {
    menu_id: string;
    restaurant_id: string;
    menu_name: string;
    menu_type: MenuType;
    is_active: boolean;
    created_at: Date;
}

export interface Category {
    category_id: string;
    menu_id: string;
    category_name: string;
    display_order: number;
    icon_emoji: string;
    is_visible: boolean;
    created_at: Date;
}

export interface MenuItem {
    item_id: string;
    category_id: string;
    item_name: string;
    description: string | null;
    price: number;
    image_url: string | null;
    allergens: string[]; // JSONB array
    dietary_tags: string[]; // JSONB array
    is_available: boolean;
    is_featured: boolean;
    display_order: number;
    created_at: Date;
    updated_at: Date;
}

export interface QRCode {
    qr_id: string;
    restaurant_id: string;
    qr_code_url: string;
    table_number: string | null;
    unique_slug: string;
    scan_count: number;
    created_at: Date;
}

export interface Analytics {
    scan_id: string;
    qr_id: string;
    scanned_at: Date;
    device_type: DeviceType | null;
    location_data: LocationData | null; // JSONB
    user_agent: string | null;
    ip_address: string | null;
}

// ================================================
// HELPER TYPES
// ================================================

export interface LocationData {
    lat?: number;
    lng?: number;
    city?: string;
    state?: string;
    country?: string;
    postal_code?: string;
}

// ================================================
// VIEW TYPES
// ================================================

export interface FullMenuView {
    restaurant_id: string;
    restaurant_name: string;
    menu_id: string;
    menu_name: string;
    menu_type: MenuType;
    category_id: string;
    category_name: string;
    icon_emoji: string;
    category_order: number;
    item_id: string;
    item_name: string;
    description: string | null;
    price: number;
    image_url: string | null;
    allergens: string[];
    dietary_tags: string[];
    is_available: boolean;
    is_featured: boolean;
    item_order: number;
}

export interface QRAnalyticsView {
    qr_id: string;
    restaurant_id: string;
    table_number: string | null;
    unique_slug: string;
    scan_count: number;
    total_scans: number;
    days_active: number;
    last_scan_at: Date | null;
    mobile_scans: number;
    tablet_scans: number;
    desktop_scans: number;
}

// ================================================
// INSERT/UPDATE TYPES (Omit auto-generated fields)
// ================================================

export type UserInsert = Omit<User, 'user_id' | 'created_at' | 'updated_at'> & {
    user_id?: string;
    created_at?: Date;
    updated_at?: Date;
};

export type RestaurantInsert = Omit<Restaurant, 'restaurant_id' | 'created_at'> & {
    restaurant_id?: string;
    created_at?: Date;
};

export type MenuInsert = Omit<Menu, 'menu_id' | 'created_at'> & {
    menu_id?: string;
    created_at?: Date;
};

export type CategoryInsert = Omit<Category, 'category_id' | 'created_at'> & {
    category_id?: string;
    created_at?: Date;
};

export type MenuItemInsert = Omit<MenuItem, 'item_id' | 'created_at' | 'updated_at'> & {
    item_id?: string;
    created_at?: Date;
    updated_at?: Date;
};

export type QRCodeInsert = Omit<QRCode, 'qr_id' | 'created_at'> & {
    qr_id?: string;
    created_at?: Date;
};

export type AnalyticsInsert = Omit<Analytics, 'scan_id' | 'scanned_at'> & {
    scan_id?: string;
    scanned_at?: Date;
};

// ================================================
// UPDATE TYPES (All fields optional except ID)
// ================================================

export type UserUpdate = Partial<Omit<User, 'user_id' | 'created_at'>> & {
    user_id: string;
};

export type RestaurantUpdate = Partial<Omit<Restaurant, 'restaurant_id' | 'created_at'>> & {
    restaurant_id: string;
};

export type MenuUpdate = Partial<Omit<Menu, 'menu_id' | 'created_at'>> & {
    menu_id: string;
};

export type CategoryUpdate = Partial<Omit<Category, 'category_id' | 'created_at'>> & {
    category_id: string;
};

export type MenuItemUpdate = Partial<Omit<MenuItem, 'item_id' | 'created_at'>> & {
    item_id: string;
};

export type QRCodeUpdate = Partial<Omit<QRCode, 'qr_id' | 'created_at'>> & {
    qr_id: string;
};
