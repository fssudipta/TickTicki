-- =================================================================
--          LARGE SCALE MOCK DATA (SIMPLIFIED SQL)
-- =================================================================
-- This script now only contains the static base data. All procedural
-- logic has been moved to the Node.js script.
-- =================================================================

-- Truncate tables individually to ensure a clean slate before inserting new data.
TRUNCATE TABLE ClassCapacity CASCADE;
TRUNCATE TABLE ScheduleVehicles CASCADE;
TRUNCATE TABLE SeatLayouts CASCADE;
TRUNCATE TABLE Stops CASCADE;
TRUNCATE TABLE Routes CASCADE;
TRUNCATE TABLE Vehicles CASCADE;


-- =================================================================
-- 1. Vehicle Fleet
-- =================================================================
INSERT INTO Vehicles (vehicle_id, type, passenger_capacity, registration_number) VALUES
(1, 'bus', 52, 'DH-METRO-B-15-1101'),
(2, 'bus', 52, 'CTG-METRO-B-11-2102'),
(3, 'bus', 56, 'DH-METRO-B-16-3103'),
(4, 'bus', 56, 'RAJ-METRO-B-11-4104'),
(5, 'bus', 52, 'SYL-METRO-B-15-5105'),
(6, 'train', 800, 'BR-701-SUBARNA'),
(7, 'train', 750, 'BR-705-PARABAT'),
(8, 'train', 850, 'BR-777-SONAR-BANGLA'),
(9, 'train', 700, 'BR-721-EKOTA'),
(10, 'train', 900, 'BR-789-DRUTAJAN'),
(11, 'plane', 72, 'S2-AGJ'),
(12, 'plane', 78, 'S2-AHK'),
(13, 'plane', 162, 'S2-AJX'),
(14, 'plane', 168, 'S2-ALN');

-- =================================================================
-- 2. Route Network
-- =================================================================
INSERT INTO Routes (route_id, start_location, end_location) VALUES
(1, 'Dhaka', 'Chittagong'), (2, 'Chittagong', 'Dhaka'),
(3, 'Dhaka', 'Sylhet'), (4, 'Sylhet', 'Dhaka'),
(5, 'Dhaka', 'Cox''s Bazar'), (6, 'Cox''s Bazar', 'Dhaka'),
(7, 'Dhaka', 'Rajshahi'), (8, 'Rajshahi', 'Dhaka'),
(9, 'Dhaka', 'Khulna'), (10, 'Khulna', 'Dhaka'),
(11, 'Dhaka', 'Barisal'), (12, 'Barisal', 'Dhaka'),
(13, 'Dhaka', 'Rangpur'), (14, 'Rangpur', 'Dhaka'),
(15, 'Dhaka', 'Mymensingh'), (16, 'Mymensingh', 'Dhaka'),
(17, 'Dhaka', 'Jessore'), (18, 'Jessore', 'Dhaka'),
(19, 'Chittagong', 'Sylhet'), (20, 'Sylhet', 'Chittagong'),
(21, 'Chittagong', 'Cox''s Bazar'), (22, 'Cox''s Bazar', 'Chittagong'),
(23, 'Rajshahi', 'Rangpur'), (24, 'Rangpur', 'Rajshahi'),
(25, 'Khulna', 'Barisal'), (26, 'Barisal', 'Khulna'),
(27, 'Dhaka', 'Comilla'), (28, 'Comilla', 'Dhaka'),
(29, 'Dhaka', 'Bogura'), (30, 'Bogura', 'Dhaka'),
(31, 'Dhaka', 'Pabna'), (32, 'Pabna', 'Dhaka'),
(33, 'Dhaka', 'Dinajpur'), (34, 'Dinajpur', 'Dhaka'),
(35, 'Dhaka', 'Narayanganj'), (36, 'Narayanganj', 'Dhaka');

-- =================================================================
-- 3. Train Stops
-- =================================================================
INSERT INTO Stops (route_id, location, sequence) VALUES
(1, 'Biman Bandar', 2), (1, 'Comilla', 3), (1, 'Laksam', 4), (1, 'Feni', 5),
(2, 'Feni', 2), (2, 'Laksam', 3), (2, 'Comilla', 4), (2, 'Biman Bandar', 5),
(3, 'Brahmanbaria', 2), (3, 'Azampur', 3), (3, 'Shaistaganj', 4),
(4, 'Shaistaganj', 2), (4, 'Azampur', 3), (4, 'Brahmanbaria', 4),
(7, 'Tangail', 2), (7, 'Sirajganj', 3), (7, 'Natore', 4),
(8, 'Natore', 2), (8, 'Sirajganj', 3), (8, 'Tangail', 4),
(9, 'Faridpur', 2), (9, 'Jessore', 3),
(10, 'Jessore', 2), (10, 'Faridpur', 3),
(13, 'Gaibandha', 2), (13, 'Bonarpara', 3),
(14, 'Bonarpara', 2), (14, 'Gaibandha', 3),
(33, 'Parbatipur', 2), (33, 'Saidpur', 3),
(34, 'Saidpur', 2), (34, 'Parbatipur', 3);
