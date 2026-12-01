# QR Menu System - Database Schema

## Overview
This database schema supports a multi-tenant QR code-based menu system for restaurants.

## Database Structure

### Tables

#### 1️⃣ **users** (Restaurant Owners)
Primary table for restaurant owners/managers.
- **Primary Key**: `user_id` (UUID)
- **Unique Constraints**: `email`
- **Notable Fields**: 
  - `subscription_plan`: Enum ('free', 'basic', 'premium', 'enterprise')
  - Timestamps: `created_at`, `updated_at`

#### 2️⃣ **restaurants**
Stores restaurant information and branding.
- **Primary Key**: `restaurant_id` (UUID)
- **Foreign Keys**: `user_id` → users
- **Unique Constraints**: `custom_domain`
- **Notable Fields**:
  - `theme_color`: Hex color code for branding
  - `is_active`: Status flag for active/inactive restaurants

#### 3️⃣ **menus**
Different menu types per restaurant (breakfast, lunch, dinner, etc.).
- **Primary Key**: `menu_id` (UUID)
- **Foreign Keys**: `restaurant_id` → restaurants
- **Menu Types**: breakfast, lunch, dinner, all_day, drinks, desserts

#### 4️⃣ **categories**
Menu sections (Appetizers, Main Course, Desserts, etc.).
- **Primary Key**: `category_id` (UUID)
- **Foreign Keys**: `menu_id` → menus
- **Notable Fields**:
  - `display_order`: Controls category sorting
  - `icon_emoji`: Visual representation

#### 5️⃣ **menu_items**
Individual food/drink items.
- **Primary Key**: `item_id` (UUID)
- **Foreign Keys**: `category_id` → categories
- **JSONB Fields**:
  - `allergens`: Array of allergen information
  - `dietary_tags`: Array of dietary classifications
- **Notable Fields**:
  - `is_featured`: Highlight special items
  - `is_available`: Real-time availability toggle

#### 6️⃣ **qr_codes**
QR codes for tables/locations.
- **Primary Key**: `qr_id` (UUID)
- **Foreign Keys**: `restaurant_id` → restaurants
- **Unique Constraints**: `unique_slug`
- **Notable Fields**:
  - `table_number`: Physical table identifier
  - `scan_count`: Cached scan statistics

#### 7️⃣ **analytics**
Scan tracking and analytics.
- **Primary Key**: `scan_id` (UUID)
- **Foreign Keys**: `qr_id` → qr_codes
- **JSONB Fields**:
  - `location_data`: Geolocation information
- **Notable Fields**:
  - `device_type`: mobile/tablet/desktop
  - `user_agent`: Browser/device details

## Key Features

### 🔐 Data Integrity
- **CASCADE DELETE**: When a parent record is deleted, all related child records are automatically deleted
- **CASCADE UPDATE**: Foreign key updates propagate to child records
- **CHECK Constraints**: Data validation at database level

### ⚡ Performance Optimizations
- **Indexed Foreign Keys**: Fast JOIN operations
- **Composite Indexes**: Optimized for common query patterns
- **GIN Indexes**: Fast JSONB queries for allergens and dietary tags
- **Timestamp Indexes**: Efficient date-based queries

### 🔄 Auto-Update Triggers
- `updated_at` columns automatically update on record modification
- Applied to: `users`, `menu_items`

### 📊 Materialized Views
1. **v_full_menu**: Complete menu hierarchy (restaurants → menus → categories → items)
2. **v_qr_analytics**: Aggregated QR code scan statistics

## Relationships

```
users (1) ──→ (N) restaurants
restaurants (1) ──→ (N) menus
restaurants (1) ──→ (N) qr_codes
menus (1) ──→ (N) categories
categories (1) ──→ (N) menu_items
qr_codes (1) ──→ (N) analytics
```

## Usage

### PostgreSQL
```bash
psql -U your_username -d your_database -f schema.sql
```

### MySQL (Requires modifications)
- Replace `UUID` with `CHAR(36)` or `VARCHAR(36)`
- Replace `JSONB` with `JSON`
- Remove `uuid_generate_v4()` and use application-level UUID generation
- Adjust timestamp syntax

## JSONB Examples

### Allergens Field
```json
["peanuts", "dairy", "shellfish"]
```

### Dietary Tags Field
```json
["vegan", "gluten-free", "organic"]
```

### Location Data Field (Analytics)
```json
{
  "lat": 40.7128,
  "lng": -74.0060,
  "city": "New York",
  "country": "USA"
}
```

## Indexes Summary

| Table | Index Type | Purpose |
|-------|-----------|---------|
| users | B-tree | Email lookup, subscription filtering |
| restaurants | B-tree | User lookup, domain routing, active status |
| menus | B-tree | Restaurant filtering, type filtering |
| categories | B-tree | Display ordering, visibility |
| menu_items | B-tree + GIN | Category lookup, availability, JSONB queries |
| qr_codes | B-tree | Restaurant lookup, slug routing |
| analytics | B-tree + GIN | Time-series queries, location queries |

## Migration Notes

1. **Enable UUID extension** first (PostgreSQL only)
2. **Run schema.sql** to create all tables, indexes, and views
3. **Verify foreign keys** are properly created
4. **Test triggers** by updating records and checking `updated_at`
5. **Add sample data** for testing (optional)

## Security Considerations

- ⚠️ **Never store plain-text passwords** - use bcrypt or similar
- 🔒 Store `password_hash` with strong hashing algorithm
- 🛡️ Consider adding row-level security (RLS) for multi-tenancy
- 📍 Anonymize IP addresses for GDPR compliance
- 🔑 Implement API-level authentication before database access
