DROP TABLE IF EXISTS OwnsShelf CASCADE;
DROP TABLE IF EXISTS PartOf CASCADE;
DROP TABLE IF EXISTS Food2 CASCADE;
DROP TABLE IF EXISTS SellFood CASCADE;
DROP TABLE IF EXISTS FoodPromotion CASCADE;
DROP TABLE IF EXISTS Shelf CASCADE;
DROP TABLE IF EXISTS Freezer CASCADE;
DROP TABLE IF EXISTS Fridge CASCADE;
DROP TABLE IF EXISTS Container CASCADE;
DROP TABLE IF EXISTS Food1 CASCADE;
DROP TABLE IF EXISTS Recipes CASCADE;
DROP TABLE IF EXISTS Users CASCADE;
DROP TABLE IF EXISTS FoodType CASCADE;
DROP TABLE IF EXISTS Stores CASCADE;
CREATE TABLE Stores (
    Name VARCHAR,
    Address VARCHAR,
    Hours VARCHAR,
    Distance DOUBLE PRECISION,
    Type VARCHAR,
    PRIMARY KEY (Name, Address)
);
CREATE TABLE FoodType (
    GlobalID INTEGER PRIMARY KEY,
    Name VARCHAR,
    Category VARCHAR,
    IsPerishable BOOLEAN
);
CREATE TABLE SellFood (
    Name VARCHAR,
    Address VARCHAR,
    GlobalID INTEGER,
    price DOUBLE PRECISION,
    PRIMARY KEY (Name, Address, GlobalID),
    FOREIGN KEY (Name, Address) REFERENCES Stores(Name, Address) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (GlobalID) REFERENCES FoodType(GlobalID) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE FoodPromotion (
    ID INTEGER,
    Label VARCHAR,
    Discount VARCHAR,
    StartDate DATE,
    EndDate DATE,
    Name VARCHAR NOT NULL,
    Address VARCHAR NOT NULL,
    GlobalID INTEGER NOT NULL,
    PRIMARY KEY (ID),
    FOREIGN KEY (Name, Address) REFERENCES Stores (Name, Address) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (GlobalID) REFERENCES FoodType(GlobalID) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE Food1 (
    ExpirationDate DATE,
    Spoiled BOOLEAN,
    PRIMARY KEY (ExpirationDate)
);
-- Created Parent for Freezer and Fridge because SHELF can't reference both
CREATE TABLE Container (
    ContainerID INTEGER PRIMARY KEY,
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
CREATE TABLE Shelf (
    ShelfID INTEGER,
    ContainerID INTEGER,
    ShelfSize INTEGER,
    DateLastCleaned DATE,
    IsShared BOOLEAN,
    PRIMARY KEY (ShelfID, ContainerID),
    FOREIGN KEY (ContainerID) REFERENCES Container(ContainerID) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE Food2 (
    FoodID INTEGER,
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
    RecipeID INTEGER PRIMARY KEY,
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
    UserID INTEGER,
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
INSERT INTO Stores (Name, Address, Hours, Distance, Type)
VALUES (
        'Walmart',
        '1234 Main St, Vancouver',
        '7:00am-11:00pm',
        1.5,
        'Grocery'
    ),
    (
        'Safeway',
        '456 Oak Ave, Vancouver',
        '6:00am-12:00am',
        3.2,
        'Grocery'
    ),
    (
        'Costco',
        '789 Costco Way, Burnaby',
        '10:00am-8:00pm',
        7.8,
        'Wholesale'
    ),
    (
        '7-Eleven',
        '101 Corner St, Vancouver',
        '12:00am-11:59pm',
        0.3,
        'Convenience'
    ),
    (
        'FreshCo',
        '202 Market Blvd, Vancouver',
        '8:00am-10:00pm',
        2.1,
        'Grocery'
    );
INSERT INTO Food1 (ExpirationDate, Spoiled)
VALUES ('2025-12-01', true),
    ('2026-03-12', false),
    ('2026-04-15', false),
    ('2026-06-30', false),
    ('2026-08-20', false),
    ('2027-01-15', false),
    ('2027-06-01', false);
INSERT INTO Container (
        ContainerID,
        URL,
        Name,
        DateLastCleaned,
        Temperature,
        ContainerType
    )
VALUES (
        1,
        'http://example.com/fridge1',
        'Main Kitchen Fridge',
        '2026-01-15',
        4,
        'Fridge'
    ),
    (
        2,
        'http://example.com/fridge2',
        'Garage Fridge',
        '2025-11-20',
        4,
        'Fridge'
    ),
    (
        3,
        'http://example.com/fridge3',
        'Mini Fridge',
        '2026-02-01',
        5,
        'Fridge'
    ),
    (
        4,
        'http://example.com/fridge4',
        'Office Fridge',
        '2026-01-05',
        4,
        'Fridge'
    ),
    (
        5,
        'http://example.com/fridge5',
        'Basement Fridge',
        '2025-12-10',
        3,
        'Fridge'
    ),
    (
        6,
        'http://example.com/freezer1',
        'Kitchen Freezer',
        '2026-01-15',
        -18,
        'Freezer'
    ),
    (
        7,
        'http://example.com/freezer2',
        'Chest Freezer',
        '2025-10-01',
        -20,
        'Freezer'
    ),
    (
        8,
        'http://example.com/freezer3',
        'Garage Freezer',
        '2025-12-15',
        -18,
        'Freezer'
    ),
    (
        9,
        'http://example.com/freezer4',
        'Mini Freezer',
        '2026-02-20',
        -15,
        'Freezer'
    ),
    (
        10,
        'http://example.com/freezer5',
        'Deep Freeze',
        '2025-09-01',
        -22,
        'Freezer'
    );
INSERT INTO Freezer (ContainerID)
VALUES (6),
    (7),
    (8),
    (9),
    (10);
INSERT INTO Fridge (ContainerID, LastDateWaterFilterSwapped)
VALUES (1, '2025-06-01'),
    (2, '2024-12-01'),
    (3, '2025-09-15'),
    (4, '2025-03-01'),
    (5, '2024-06-01');
INSERT INTO SellFood (Name, Address, GlobalID, price)
VALUES ('Walmart', '1234 Main St, Vancouver', 1, 4.99),
    ('Walmart', '1234 Main St, Vancouver', 2, 5.49),
    ('Walmart', '1234 Main St, Vancouver', 3, 9.99),
    ('Safeway', '456 Oak Ave, Vancouver', 1, 5.29),
    ('Safeway', '456 Oak Ave, Vancouver', 8, 3.99),
    ('Costco', '789 Costco Way, Burnaby', 6, 12.99),
    ('Costco', '789 Costco Way, Burnaby', 7, 8.99),
    ('FreshCo', '202 Market Blvd, Vancouver', 4, 2.99),
    (
        'FreshCo',
        '202 Market Blvd, Vancouver',
        10,
        1.99
    ),
    ('7-Eleven', '101 Corner St, Vancouver', 8, 4.49);
INSERT INTO FoodPromotion (
        ID,
        Label,
        Discount,
        StartDate,
        EndDate,
        Name,
        Address,
        GlobalID
    )
VALUES (
        1,
        'Spring Sale',
        '20%',
        '2026-03-01',
        '2026-03-31',
        'Walmart',
        '1234 Main St, Vancouver',
        1
    ),
    (
        2,
        'Easter Deal',
        '15%',
        '2026-03-25',
        '2026-04-05',
        'Safeway',
        '456 Oak Ave, Vancouver',
        2
    ),
    (
        3,
        'Bulk Buy',
        '10%',
        '2026-03-01',
        '2026-05-01',
        'Costco',
        '789 Costco Way, Burnaby',
        6
    ),
    (
        4,
        'Fresh Week',
        '25%',
        '2026-03-06',
        '2026-03-12',
        'FreshCo',
        '202 Market Blvd, Vancouver',
        4
    ),
    (
        5,
        'Weekend Special',
        '30%',
        '2026-03-07',
        '2026-03-08',
        'Safeway',
        '456 Oak Ave, Vancouver',
        8
    );
INSERT INTO Shelf (
        ShelfID,
        ContainerID,
        ShelfSize,
        DateLastCleaned,
        IsShared
    )
VALUES (1, 1, 30, '2026-02-01', true),
    (2, 1, 25, '2026-01-15', false),
    (3, 1, 20, '2026-01-15', false),
    (1, 2, 30, '2025-12-01', false),
    (1, 6, 40, '2026-01-20', true),
    (2, 6, 35, '2026-01-20', false),
    (1, 7, 50, '2025-11-01', false);
INSERT INTO Food2 (
        FoodID,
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
        1,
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
        2,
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
        3,
        '2026-06-30',
        false,
        'Cheddar Cheese',
        1,
        5,
        3,
        1,
        '2026-02-15'
    ),
    (
        4,
        '2025-12-01',
        false,
        'Chicken Breast',
        2,
        3,
        1,
        2,
        '2025-11-20'
    ),
    (
        5,
        '2027-01-15',
        true,
        'Frozen Pizza',
        3,
        6,
        1,
        6,
        '2026-02-10'
    ),
    (
        6,
        '2027-06-01',
        false,
        'Frozen Blueberries',
        2,
        7,
        2,
        6,
        '2026-01-05'
    ),
    (
        7,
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
        RecipeID,
        MealType,
        Name,
        PrepTime,
        HowManyItFeeds
    )
VALUES (1, 'Breakfast', 'Classic Omelette', 10, 2),
    (2, 'Lunch', 'Caesar Salad', 15, 4),
    (3, 'Dinner', 'Chicken Stir Fry', 25, 3),
    (4, 'Breakfast', 'Blueberry Smoothie', 5, 2),
    (5, 'Lunch', 'Grilled Cheese Sandwich', 10, 1);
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
        UserID,
        Username,
        Color,
        FirstName,
        LastName,
        Address
    )
VALUES (
        1,
        'alice',
        '#000000',
        'Alice',
        'Johnson',
        '123 Maple St, Vancouver'
    ),
    (
        2,
        'bob',
        '#0000FF',
        'Bob',
        'Smith',
        '456 Oak Ave, Vancouver'
    ),
    (
        3,
        'carol',
        '#FF0000',
        'Carol',
        'White',
        '789 Pine Rd, Burnaby'
    ),
    (
        4,
        'david',
        '#FFFF00',
        'David',
        'Brown',
        '101 Cedar Ln, Vancouver'
    ),
    (
        5,
        'emma',
        '#800080',
        'Emma',
        'Davis',
        '202 Birch Blvd, Vancouver'
    );
INSERT INTO OwnsShelf (ShelfID, ContainerID, UserID)
VALUES (1, 1, 1),
    (2, 1, 1),
    (3, 1, 2),
    (1, 2, 3),
    (1, 6, 4),
    (2, 6, 5),
    (1, 7, 4);