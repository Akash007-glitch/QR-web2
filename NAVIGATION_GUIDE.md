# 📱 Navigation Guide

Easy guide for accessing different parts of the QR Menu system.

## 🏠 Landing Page

**URL**: `https://your-domain.com/`

The main entry point with quick access to all system views:
- Customer order interface (select table)
- Kitchen dashboard access
- Owner dashboard access
- QR code generator for tables

## 👤 Customer View

### How Customers Access

**Method 1: Scan QR Code** (Recommended)
1. Customer scans QR code on their table
2. Opens directly to menu for that specific table
3. Can browse menu and place orders

**Method 2: Manual Selection**
1. Visit `https://your-domain.com/`
2. Click on their table number (Table 1, Table 2, etc.)
3. Browse menu and place orders

**Direct URL Format**: `https://your-domain.com/customer?table=X`

Example:
- Table 1: `https://your-domain.com/customer?table=1`
- Table 2: `https://your-domain.com/customer?table=2`

## 🔥 Kitchen Dashboard

### How Kitchen Staff Access

**Method 1: From Landing Page**
1. Visit `https://your-domain.com/`
2. Click "Open Kitchen Dashboard" button

**Method 2: Direct URL**
- Visit `https://your-domain.com/kitchen`

**Method 3: Bookmark**
- Bookmark `https://your-domain.com/kitchen` on kitchen tablet/computer

### What Kitchen Staff Can Do
- View all incoming orders in real-time
- See order details (items, quantities, table number)
- Update order status (Pending → Preparing → Ready → Served)
- Filter orders by status

## 👑 Owner Dashboard

### How Owners Access

**Method 1: From Landing Page**
1. Visit `https://your-domain.com/`
2. Click "Open Owner Dashboard" button

**Method 2: Direct URL**
- Visit `https://your-domain.com/owner`

**Method 3: Bookmark**
- Bookmark `https://your-domain.com/owner` for easy access

### What Owners Can Do
- Manage menu items (add, edit, delete)
- Manage categories
- Generate and download QR codes
- View analytics and reports
- Configure restaurant settings

## 📋 Quick Reference

| Role | URL | Access Method |
|------|-----|---------------|
| **Customer** | `/customer?table=1` | QR Code scan or table selection |
| **Kitchen** | `/kitchen` | Direct URL or landing page |
| **Owner** | `/owner` | Direct URL or landing page |

## 🔗 Setting Up Access

### For Customers
1. Generate QR codes from landing page
2. Download QR code images
3. Print and laminate QR codes
4. Place on restaurant tables
5. Customers scan to order

### For Kitchen Staff
1. Set up tablet/computer in kitchen
2. Bookmark `https://your-domain.com/kitchen`
3. Keep browser open to see real-time orders
4. Optional: Set as browser homepage

### For Restaurant Owners
1. Bookmark `https://your-domain.com/owner` on your device
2. Access from computer, tablet, or smartphone
3. Manage restaurant remotely

## 🎯 Best Practices

### Customer Experience
- Place QR codes in clear, visible locations on tables
- Consider table stands or laminated cards
- Test QR codes regularly to ensure they work
- Provide WiFi information nearby for customers

### Kitchen Operations
- Keep kitchen dashboard open on dedicated device
- Enable sound notifications (if added)
- Refresh page if orders don't appear
- Train staff on status updates

### Owner Management
- Regularly update menu items and prices
- Generate new QR codes when URLs change
- Monitor analytics to track popular items
- Keep categories organized

## ❓ Common Questions

**Q: Can customers access the menu without scanning QR code?**  
A: Yes, they can visit the landing page and manually select their table.

**Q: Do I need to log in to access kitchen or owner dashboard?**  
A: Currently no authentication is required. Consider adding password protection for production (see AUTH_README.md).

**Q: What happens if a customer scans a QR code for the wrong table?**  
A: They can go back to the landing page and select the correct table, or scan the correct QR code.

**Q: Can kitchen staff access from mobile phones?**  
A: Yes! All dashboards are fully responsive and work on mobile devices.

**Q: How do I create new QR codes if I add more tables?**  
A: Visit the landing page, scroll to "Generate QR Codes" section, and generate codes for your new tables.

## 🔄 Legacy URL Support

The system supports old URL formats and automatically redirects:

| Old Format | New Format |
|------------|-----------|
| `/?table=1` | `/customer?table=1` |
| `/?staff=kitchen` | `/kitchen` |
| `/?view=owner-dashboard` | `/owner` |

Old QR codes will continue to work through automatic redirects.

## 📞 Need Help?

- Check that you're using the correct URL format
- Ensure you have internet connection
- Clear browser cache if pages don't load
- Contact technical support if issues persist
