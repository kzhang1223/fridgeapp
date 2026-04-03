DROP TABLE IF EXISTS OwnsShelf CASCADE;
DROP TABLE IF EXISTS PartOf CASCADE;
DROP TABLE IF EXISTS Food2 CASCADE;
DROP TABLE IF EXISTS SellFood CASCADE;
DROP TABLE IF EXISTS Shelf CASCADE;
DROP TABLE IF EXISTS Freezer CASCADE;
DROP TABLE IF EXISTS Fridge CASCADE;
DROP TABLE IF EXISTS FridgeGroup CASCADE;
DROP TABLE IF EXISTS Container CASCADE;
DROP TABLE IF EXISTS Food1 CASCADE;
DROP TABLE IF EXISTS Recipes CASCADE;
DROP TABLE IF EXISTS Users CASCADE;
DROP TABLE IF EXISTS FoodType CASCADE;
DROP TABLE IF EXISTS FoodPromotions CASCADE;
DROP TABLE IF EXISTS Stores CASCADE;
CREATE TABLE Stores (
    StoreID INTEGER GENERATED ALWAYS AS IDENTITY,
    Name VARCHAR,
    Address VARCHAR,
    Hours VARCHAR,
    Type VARCHAR,
    PRIMARY KEY (StoreID)
);
CREATE TABLE FoodType (
    GlobalID INTEGER PRIMARY KEY,
    Name VARCHAR,
    Category VARCHAR,
    IsPerishable BOOLEAN
);
CREATE TABLE SellFood (
    StoreID INTEGER,
    GlobalID INTEGER,
    price DOUBLE PRECISION,
    PRIMARY KEY (StoreID, GlobalID),
    FOREIGN KEY (StoreID) REFERENCES Stores(StoreID) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (GlobalID) REFERENCES FoodType(GlobalID) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE FoodPromotions (
    ID INTEGER GENERATED ALWAYS AS IDENTITY,
    Label VARCHAR NOT NULL,
    Discount INTEGER NOT NULL,
    StartDate DATE NOT NULL,
    EndDate DATE NOT NULL,
    StoreID INTEGER NOT NULL,
    GlobalID INTEGER NOT NULL,
    PRIMARY KEY (ID),
    FOREIGN KEY (StoreID) REFERENCES Stores(StoreID) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (GlobalID) REFERENCES FoodType(GlobalID) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE Food1 (
    ExpirationDate DATE,
    Spoiled BOOLEAN,
    PRIMARY KEY (ExpirationDate)
);
-- Created Parent for Freezer and Fridge because SHELF can't reference both
CREATE TABLE Container (
    ContainerID INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    URL VARCHAR,
    Name VARCHAR,
    DateLastCleaned DATE,
    Temperature INTEGER,
    ContainerType VARCHAR NOT NULL CHECK (ContainerType IN ('Fridge', 'Freezer'))
);
CREATE TABLE Freezer (
    ContainerID INTEGER PRIMARY KEY,
    FOREIGN KEY (ContainerID) REFERENCES Container(ContainerID) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE Fridge (
    ContainerID INTEGER PRIMARY KEY,
    LastDateWaterFilterSwapped DATE,
    FOREIGN KEY (ContainerID) REFERENCES Container(ContainerID) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE FridgeGroup (
    FridgeID INTEGER NOT NULL,
    FreezerID INTEGER,
    PRIMARY KEY (FridgeID),
    FOREIGN KEY (FridgeID) REFERENCES Fridge(ContainerID),
    FOREIGN KEY (FreezerID) REFERENCES Freezer(ContainerID)
);
CREATE TABLE Shelf (
    ShelfID INTEGER GENERATED ALWAYS AS IDENTITY,
    ContainerID INTEGER,
    ShelfSize INTEGER,
    DateLastCleaned DATE,
    IsShared BOOLEAN,
    PRIMARY KEY (ShelfID, ContainerID),
    FOREIGN KEY (ContainerID) REFERENCES Container(ContainerID) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE Food2 (
    FoodID INTEGER GENERATED ALWAYS AS IDENTITY,
    ExpirationDate DATE,
    IsShared BOOLEAN,
    Name VARCHAR,
    Quantity INTEGER,
    GlobalID INTEGER NOT NULL,
    ShelfID INTEGER NOT NULL,
    ContainerID INTEGER NOT NULL,
    DatePutIn DATE NOT NULL,
    PRIMARY KEY (FoodID),
    FOREIGN KEY (GlobalID) REFERENCES FoodType(GlobalID) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (ShelfID, ContainerID) REFERENCES Shelf(ShelfID, ContainerID) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE Recipes (
    RecipeID INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    MealType VARCHAR,
    Name VARCHAR,
    PrepTime INTEGER,
    HowManyItFeeds INTEGER
);
CREATE TABLE PartOf (
    RecipeID INTEGER,
    GlobalID INTEGER,
    QuantityNeeded DOUBLE PRECISION NOT NULL,
    PRIMARY KEY (RecipeID, GlobalID),
    FOREIGN KEY (RecipeID) REFERENCES Recipes(RecipeID) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (GlobalID) REFERENCES FoodType(GlobalID) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE Users (
    UserID INTEGER GENERATED ALWAYS AS IDENTITY,
    Color VARCHAR(7) CHECK (Color ~ '^#[a-f0-9A-F]{6}$'),
    Username VARCHAR UNIQUE NOT NULL,
    FirstName VARCHAR,
    LastName VARCHAR,
    Address VARCHAR,
    PRIMARY KEY (UserID)
);
CREATE TABLE OwnsShelf (
    ShelfID INTEGER,
    ContainerID INTEGER,
    UserID INTEGER,
    PRIMARY KEY (ShelfID, ContainerID, UserID),
    FOREIGN KEY (ShelfID, ContainerID) REFERENCES Shelf(ShelfID, ContainerID) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE ON UPDATE CASCADE
);
-- =====================Mock Data==========================
INSERT INTO FoodType (GlobalID, Name, Category, IsPerishable)
VALUES (1, 'Whole Milk', 'Dairy', true),
    (2, 'Eggs', 'Dairy', true),
    (3, 'Chicken Breast', 'Meat', true),
    (4, 'Baby Spinach', 'Vegetable', true),
    (5, 'Cheddar Cheese', 'Dairy', true),
    (6, 'Frozen Pizza', 'Prepared Foods', true),
    (7, 'Frozen Blueberries', 'Fruit', true),
    (8, 'Orange Juice', 'Beverage', true),
    (9, 'Butter', 'Dairy', true),
    (
        10,
        'Garlic Cloves',
        'Vegetable',
        false
    );
INSERT INTO Stores (Name, Address, Hours, Type)
VALUES (
        'Walmart',
        '1234 Main St, Vancouver',
        '7:00am-11:00pm',
        'Grocery'
    ),
    (
        'Safeway',
        '456 Oak Ave, Vancouver',
        '6:00am-12:00am',
        'Grocery'
    ),
    (
        'Costco',
        '789 Costco Way, Burnaby',
        '10:00am-8:00pm',
        'Wholesale'
    ),
    (
        '7-Eleven',
        '101 Corner St, Vancouver',
        '12:00am-11:59pm',
        'Convenience'
    ),
    (
        'FreshCo',
        '202 Market Blvd, Vancouver',
        '8:00am-10:00pm',
        'Grocery'
    );
INSERT INTO Food1 (ExpirationDate, Spoiled)
VALUES ('2025-12-01', true),
    ('2026-03-12', true),
    ('2026-04-15', false),
    ('2026-06-30', false),
    ('2026-08-20', false),
    ('2027-01-15', false),
    ('2027-06-01', false);
INSERT INTO Container (
        URL,
        Name,
        DateLastCleaned,
        Temperature,
        ContainerType
    )
VALUES (
        'http://example.com/fridge1',
        'Main Kitchen Fridge',
        '2026-01-15',
        4,
        'Fridge'
    ),
    (
        'http://example.com/fridge2',
        'Garage Fridge',
        '2025-11-20',
        4,
        'Fridge'
    ),
    (
        'http://example.com/fridge3',
        'Mini Fridge',
        '2026-02-01',
        5,
        'Fridge'
    ),
    (
        'http://example.com/fridge4',
        'Office Fridge',
        '2026-01-05',
        4,
        'Fridge'
    ),
    (
        'http://example.com/fridge5',
        'Basement Fridge',
        '2025-12-10',
        3,
        'Fridge'
    ),
    (
        'http://example.com/freezer1',
        'Kitchen Freezer',
        '2026-01-15',
        -18,
        'Freezer'
    ),
    (
        'http://example.com/freezer2',
        'Chest Freezer',
        '2025-10-01',
        -20,
        'Freezer'
    ),
    (
        'http://example.com/freezer3',
        'Garage Freezer',
        '2025-12-15',
        -18,
        'Freezer'
    ),
    (
        'http://example.com/freezer4',
        'Mini Freezer',
        '2026-02-20',
        -15,
        'Freezer'
    ),
    (
        'http://example.com/freezer5',
        'Deep Freeze',
        '2025-09-01',
        -22,
        'Freezer'
    );
INSERT INTO Freezer (ContainerID)
VALUES (6),
    (7),
    (8);
INSERT INTO Fridge (ContainerID, LastDateWaterFilterSwapped)
VALUES (1, '2025-06-01'),
    (2, '2024-12-01'),
    (3, '2025-09-15'),
    (4, '2025-03-01'),
    (5, '2024-06-01');
INSERT INTO FridgeGroup (FridgeID, FreezerID)
VALUES (1, NULL),
    (2, 6),
    (3, 7),
    (4, NULL),
    (5, 8);
INSERT INTO SellFood (StoreID, GlobalID, price)
VALUES (1, 1, 4.99),
    (1, 2, 5.49),
    (1, 3, 9.99),
    (2, 1, 5.29),
    (2, 8, 3.99),
    (3, 6, 12.99),
    (3, 7, 8.99),
    (4, 4, 2.99),
    (4, 10, 1.99),
    (5, 8, 4.49);
INSERT INTO FoodPromotions (
        Label,
        Discount,
        StartDate,
        EndDate,
        StoreID,
        GlobalID
    )
VALUES (
        'Spring Sale',
        5,
        '2026-03-01',
        '2026-03-31',
        1,
        1
    ),
    (
        'Spring Cleaning',
        30,
        '2026-03-01',
        '2026-03-25',
        5,
        4
    ),
    (
        'Deal Deal Deal',
        30,
        '2026-03-03',
        '2026-03-22',
        3,
        2
    ),
    (
        'Easter Deal',
        15,
        '2026-03-25',
        '2026-04-05',
        2,
        2
    ),
    (
        'Bulk Buy',
        10,
        '2026-03-01',
        '2026-05-01',
        3,
        6
    ),
    (
        'Fresh Week',
        25,
        '2026-03-06',
        '2026-03-12',
        4,
        4
    ),
    (
        'Weekend Special',
        30,
        '2026-03-07',
        '2026-03-08',
        2,
        8
    );
INSERT INTO Shelf (
        ContainerID,
        ShelfSize,
        DateLastCleaned,
        IsShared
    )
VALUES (1, 30, '2026-02-01', true),
    (1, 25, '2026-01-15', false),
    (1, 20, '2026-01-15', false),
    (2, 30, '2025-12-01', false),
    (2, 40, '2026-01-20', true),
    (3, 35, '2026-01-20', false),
    (4, 50, '2025-11-01', false),
    (4, 20, '2025-11-01', false),
    (6, 20, '2025-11-01', false),
    (7, 20, '2025-11-01', false),
    (8, 20, '2025-11-01', false);
INSERT INTO Food2 (
        ExpirationDate,
        IsShared,
        Name,
        Quantity,
        GlobalID,
        ShelfID,
        ContainerID,
        DatePutIn
    )
VALUES (
        '2026-03-12',
        true,
        'Whole Milk',
        2,
        1,
        1,
        1,
        '2026-03-01'
    ),
    (
        '2026-04-15',
        false,
        'Eggs',
        12,
        2,
        2,
        1,
        '2026-03-01'
    ),
    (
        '2026-06-30',
        false,
        'Cheddar Cheese',
        1,
        5,
        1,
        1,
        '2026-02-15'
    ),
    (
        '2025-12-01',
        false,
        'Chicken Breast',
        2,
        3,
        2,
        1,
        '2025-11-20'
    ),
    (
        '2027-01-15',
        true,
        'Frozen Pizza',
        3,
        6,
        2,
        1,
        '2026-02-10'
    ),
    (
        '2027-06-01',
        false,
        'Frozen Blueberries',
        2,
        7,
        2,
        1,
        '2026-01-05'
    ),
    (
        '2026-08-20',
        false,
        'Orange Juice',
        1,
        8,
        1,
        1,
        '2026-03-03'
    );
INSERT INTO Recipes (
        MealType,
        Name,
        PrepTime,
        HowManyItFeeds
    )
VALUES ('Breakfast', 'Classic Omelette', 10, 2),
    ('Lunch', 'Caesar Salad', 15, 4),
    ('Dinner', 'Chicken Stir Fry', 25, 3),
    ('Breakfast', 'Blueberry Smoothie', 5, 2),
    ('Lunch', 'Grilled Cheese Sandwich', 10, 1);
INSERT INTO PartOf (RecipeID, GlobalID, QuantityNeeded)
VALUES (1, 2, 3.0),
    (1, 9, 1.0),
    (2, 4, 2.0),
    (3, 3, 1.0),
    (3, 10, 3.0),
    (4, 7, 1.0),
    (4, 8, 1.0),
    (5, 5, 2.0),
    (5, 9, 1.0);
INSERT INTO Users (
        Username,
        Color,
        FirstName,
        LastName,
        Address
    )
VALUES (
        'alice',
        '#000000',
        'Alice',
        'Johnson',
        '123 Maple St, Vancouver'
    ),
    (
        'bob',
        '#0000FF',
        'Bob',
        'Smith',
        '456 Oak Ave, Vancouver'
    ),
    (
        'carol',
        '#FF0000',
        'Carol',
        'White',
        '789 Pine Rd, Burnaby'
    ),
    (
        'david',
        '#FFFF00',
        'David',
        'Brown',
        '101 Cedar Ln, Vancouver'
    ),
    (
        'emma',
        '#800080',
        'Emma',
        'Davis',
        '202 Birch Blvd, Vancouver'
    );
INSERT INTO OwnsShelf (ShelfID, ContainerID, UserID)
VALUES (1, 1, 1),
    (2, 1, 1),
    (3, 1, 1),
    (3, 1, 2),
    (2, 1, 2),
    (1, 1, 2),
    (4, 2, 3),
    (5, 2, 3),
    (5, 2, 4),
    (6, 3, 5),
    (7, 4, 4),
    (8, 4, 2),
    (9, 6, 2),
    (10, 7, 2),
    (11, 8, 2);