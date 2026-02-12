# Inventory Management System - Backend Database Schema

## Database Schema for .NET 8 Web API & SQL Server

This document provides the required database tables and their structure to integrate with the frontend React application.

---

## 1. Users Table

Stores user authentication and profile information.

```sql
CREATE TABLE [dbo].[Users] (
    [UserId] INT PRIMARY KEY IDENTITY(1,1),
    [Username] NVARCHAR(100) NOT NULL UNIQUE,
    [Email] NVARCHAR(100) UNIQUE,
    [PasswordHash] NVARCHAR(MAX) NOT NULL,
    [PasswordSalt] NVARCHAR(MAX),
    [Role] NVARCHAR(50) NOT NULL DEFAULT 'InventoryUser', -- Admin, Manager, InventoryUser
    [IsActive] BIT NOT NULL DEFAULT 1,
    [CreatedAt] DATETIME NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(100),
    [ModifiedAt] DATETIME,
    [ModifiedBy] NVARCHAR(100)
);
```

---

## 2. Items Table

Master data for inventory items.

```sql
CREATE TABLE [dbo].[Items] (
    [ItemId] INT PRIMARY KEY IDENTITY(1,1),
    [Code] NVARCHAR(50) NOT NULL UNIQUE, -- SKU Code
    [Name] NVARCHAR(200) NOT NULL,
    [Description] NVARCHAR(MAX),
    [Category] NVARCHAR(100),
    [UOM] NVARCHAR(20) NOT NULL, -- Unit of Measurement (Unit, Kg, Box, Meter, etc.)
    [MinStock] INT NOT NULL DEFAULT 0, -- Minimum stock level threshold
    [Status] NVARCHAR(20) NOT NULL DEFAULT 'Active', -- Active, Inactive
    [CreatedAt] DATETIME NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(100),
    [ModifiedAt] DATETIME,
    [ModifiedBy] NVARCHAR(100)
);

CREATE INDEX [IX_Items_Code] ON [dbo].[Items]([Code]);
CREATE INDEX [IX_Items_Status] ON [dbo].[Items]([Status]);
```

---

## 3. CurrentStock Table

Real-time stock tracking (derived from transactions).

```sql
CREATE TABLE [dbo].[CurrentStock] (
    [ItemId] INT PRIMARY KEY,
    [QtyOnHand] INT NOT NULL DEFAULT 0, -- Current quantity
    [UpdatedAt] DATETIME NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT [FK_CurrentStock_Items] FOREIGN KEY ([ItemId])
        REFERENCES [dbo].[Items]([ItemId]) ON DELETE CASCADE
);
```

---

## 4. StockTransactions Table (Header)

Transaction ledger entries.

```sql
CREATE TABLE [dbo].[StockTransactions] (
    [TxnId] INT PRIMARY KEY IDENTITY(1,1),
    [TxnType] NVARCHAR(20) NOT NULL, -- Inward, Outward, Adjustment
    [TxnDate] DATETIME NOT NULL,
    [RefNo] NVARCHAR(100), -- Purchase Order, Sales Order, etc.
    [Remarks] NVARCHAR(MAX),
    [Status] NVARCHAR(20) DEFAULT 'Active', -- Active, Void
    [CreatedAt] DATETIME NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(100) NOT NULL,
    [ModifiedAt] DATETIME,
    [ModifiedBy] NVARCHAR(100)
);

CREATE INDEX [IX_StockTransactions_Date] ON [dbo].[StockTransactions]([TxnDate]);
CREATE INDEX [IX_StockTransactions_Type] ON [dbo].[StockTransactions]([TxnType]);
```

---

## 5. StockTransactionLines Table (Detail)

Line items for each transaction.

```sql
CREATE TABLE [dbo].[StockTransactionLines] (
    [LineId] INT PRIMARY KEY IDENTITY(1,1),
    [TxnId] INT NOT NULL,
    [ItemId] INT NOT NULL,
    [Qty] INT NOT NULL, -- Positive number
    [Direction] NVARCHAR(1) NOT NULL, -- '+' for increase, '-' for decrease
    [AdjustmentReason] NVARCHAR(200), -- Only for Adjustment type
    [CreatedAt] DATETIME NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT [FK_StockTransactionLines_TxnId] FOREIGN KEY ([TxnId])
        REFERENCES [dbo].[StockTransactions]([TxnId]) ON DELETE CASCADE,
    CONSTRAINT [FK_StockTransactionLines_ItemId] FOREIGN KEY ([ItemId])
        REFERENCES [dbo].[Items]([ItemId])
);

CREATE INDEX [IX_StockTransactionLines_TxnId] ON [dbo].[StockTransactionLines]([TxnId]);
CREATE INDEX [IX_StockTransactionLines_ItemId] ON [dbo].[StockTransactionLines]([ItemId]);
```

---

## 6. StockAlerts Table (Optional)

Track acknowledged alerts.

```sql
CREATE TABLE [dbo].[StockAlerts] (
    [AlertId] INT PRIMARY KEY IDENTITY(1,1),
    [ItemId] INT NOT NULL,
    [AlertType] NVARCHAR(20) NOT NULL, -- Low, Out
    [IsActive] BIT NOT NULL DEFAULT 1,
    [CreatedAt] DATETIME NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT [FK_StockAlerts_Items] FOREIGN KEY ([ItemId])
        REFERENCES [dbo].[Items]([ItemId]) ON DELETE CASCADE
);
```

---

## 7. AlertAcknowledgements Table (Optional)

Audit trail for alert acknowledgements.

```sql
CREATE TABLE [dbo].[AlertAcknowledgements] (
    [AckId] INT PRIMARY KEY IDENTITY(1,1),
    [AlertId] INT NOT NULL,
    [ItemId] INT NOT NULL,
    [AcknowledgedBy] NVARCHAR(100) NOT NULL,
    [AcknowledgedAt] DATETIME NOT NULL DEFAULT GETUTCDATE(),
    [Notes] NVARCHAR(MAX),
    CONSTRAINT [FK_AlertAck_Alert] FOREIGN KEY ([AlertId])
        REFERENCES [dbo].[StockAlerts]([AlertId]) ON DELETE CASCADE
);
```

---

## Entity Framework Core Models

### User Entity
```csharp
public class User
{
    public int UserId { get; set; }
    public string Username { get; set; }
    public string Email { get; set; }
    public string PasswordHash { get; set; }
    public string PasswordSalt { get; set; }
    public string Role { get; set; } // Admin, Manager, InventoryUser
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public string CreatedBy { get; set; }
    public DateTime? ModifiedAt { get; set; }
    public string ModifiedBy { get; set; }
}
```

### Item Entity
```csharp
public class Item
{
    public int ItemId { get; set; }
    public string Code { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public string Category { get; set; }
    public string UOM { get; set; }
    public int MinStock { get; set; }
    public string Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public string CreatedBy { get; set; }
    public DateTime? ModifiedAt { get; set; }
    public string ModifiedBy { get; set; }

    public virtual CurrentStock CurrentStock { get; set; }
    public virtual ICollection<StockTransactionLine> TransactionLines { get; set; }
}
```

### CurrentStock Entity
```csharp
public class CurrentStock
{
    public int ItemId { get; set; }
    public int QtyOnHand { get; set; }
    public DateTime UpdatedAt { get; set; }

    public virtual Item Item { get; set; }
}
```

### StockTransaction Entity
```csharp
public class StockTransaction
{
    public int TxnId { get; set; }
    public string TxnType { get; set; } // Inward, Outward, Adjustment
    public DateTime TxnDate { get; set; }
    public string RefNo { get; set; }
    public string Remarks { get; set; }
    public string Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public string CreatedBy { get; set; }
    public DateTime? ModifiedAt { get; set; }
    public string ModifiedBy { get; set; }

    public virtual ICollection<StockTransactionLine> Lines { get; set; }
}
```

### StockTransactionLine Entity
```csharp
public class StockTransactionLine
{
    public int LineId { get; set; }
    public int TxnId { get; set; }
    public int ItemId { get; set; }
    public int Qty { get; set; }
    public char Direction { get; set; } // '+', '-'
    public string AdjustmentReason { get; set; }
    public DateTime CreatedAt { get; set; }

    public virtual StockTransaction Transaction { get; set; }
    public virtual Item Item { get; set; }
}
```

---

## API Endpoints Required

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh-token` - Refresh JWT token

### Items Management
- `GET /api/items` - List items with pagination, filter, search
- `GET /api/items/{id}` - Get single item
- `POST /api/items` - Create item
- `PUT /api/items/{id}` - Update item
- `DELETE /api/items/{id}` - Delete item (logical)

### Stock Transactions
- `GET /api/transactions` - List transactions with pagination
- `POST /api/transactions` - Create new transaction
- `GET /api/transactions/{id}` - Get transaction details
- `GET /api/current-stock` - Get current stock for all items
- `GET /api/current-stock/{itemId}` - Get current stock for specific item

### Alerts
- `GET /api/alerts` - Get low stock and out of stock alerts
- `GET /api/alerts?status=low` - Filter alerts by type
- `POST /api/alerts/{alertId}/acknowledge` - Acknowledge alert
- `GET /api/alerts/count` - Get alert count summary

### Reports
- `GET /api/reports/current-stock` - Current stock snapshot
- `GET /api/reports/monthly-movement?month=01&year=2024` - Monthly movement report
- `POST /api/reports/export-current-stock` - Export current stock to Excel
- `POST /api/reports/export-monthly-movement` - Export monthly report to Excel

---

## Business Logic Rules

### Stock Calculation
```
Closing Qty = Opening Qty + Total Inward - Total Outward + Adjustment
```

### Alert Generation
```
If Item.MinStock > CurrentStock.QtyOnHand => Generate Alert
  - If QtyOnHand = 0 => "Out of Stock"
  - If QtyOnHand < MinStock => "Low Stock"
```

### Transaction Processing
1. Validate item exists and is active
2. Validate quantity > 0
3. For Outward: Check sufficient stock available
4. Update StockTransactionLines
5. Recalculate CurrentStock
6. Trigger alert if stock falls below minimum
7. Audit log (CreatedBy timestamp)

### Access Control
- **Admin**: Full access to all modules
- **Manager**: View-only access to Dashboard, Reports, Alerts
- **InventoryUser**: Create/Edit Transactions, manage Items, view stock

---

## Database Initialization

### Create Database Context
```csharp
public class InventoryDbContext : DbContext
{
    public DbSet<User> Users { get; set; }
    public DbSet<Item> Items { get; set; }
    public DbSet<CurrentStock> CurrentStock { get; set; }
    public DbSet<StockTransaction> StockTransactions { get; set; }
    public DbSet<StockTransactionLine> StockTransactionLines { get; set; }
    public DbSet<StockAlert> StockAlerts { get; set; }
    public DbSet<AlertAcknowledgement> AlertAcknowledgements { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // Configure relationships, constraints, defaults
        modelBuilder.Entity<CurrentStock>()
            .HasOne(cs => cs.Item)
            .WithOne(i => i.CurrentStock)
            .HasForeignKey<CurrentStock>(cs => cs.ItemId);
    }
}
```

---

## Sample Data for Testing

```sql
INSERT INTO [dbo].[Items] VALUES 
('SKU-001', 'Laptop Computer', 'High-end computing device', 'Electronics', 'Unit', 10, 'Active', GETUTCDATE(), 'Admin', NULL, NULL),
('SKU-002', 'Monitor 24 inch', 'Full HD Monitor', 'Electronics', 'Unit', 8, 'Active', GETUTCDATE(), 'Admin', NULL, NULL),
('SKU-003', 'Keyboard', 'Mechanical Keyboard', 'Peripherals', 'Unit', 20, 'Active', GETUTCDATE(), 'Admin', NULL, NULL);

INSERT INTO [dbo].[CurrentStock] VALUES 
(1, 5, GETUTCDATE()),
(2, 0, GETUTCDATE()),
(3, 45, GETUTCDATE());
```

---

## Integration Checklist

- [ ] Create all tables in SQL Server
- [ ] Set up Entity Framework Core DbContext
- [ ] Configure JWT authentication
- [ ] Implement API endpoints for Items
- [ ] Implement API endpoints for Transactions
- [ ] Implement stock calculation logic
- [ ] Implement alert generation logic
- [ ] Add pagination and filtering to endpoints
- [ ] Create Excel export functionality
- [ ] Set up audit logging
- [ ] Implement role-based access control (RBAC)
- [ ] Add input validation (Fluent Validation)
- [ ] Configure CORS for React frontend
- [ ] Test all endpoints with Postman/Swagger
