# Database Population Scripts

This directory contains scripts to populate the TickTicki database with sample data.

## Scripts Overview

### 1. `complete-population.js` (Recommended)
**Complete database population script that runs everything in the correct order.**

```bash
node backend/scripts/complete-population.js
```

This script will:
- Check existing TicketClasses table
- Generate train and plane schedules for July 10 - August 10, 2025
- Regenerate ClassCapacity entries for all schedule vehicles
- Display final statistics

### 2. `populate-ticket-classes.js`
**Checks and displays existing ticket classes from the database.**

```bash
node backend/scripts/populate-ticket-classes.js
```

This script:
- Checks if ticket classes exist in the database
- Displays all existing ticket classes with their price multipliers
- Assumes the TicketClasses table is already populated with the required data

### 3. `populate-trains-planes.js`
**Generates schedules for trains and planes for July 10 - August 10, 2025.**

```bash
node backend/scripts/populate-trains-planes.js
```

This script:
- Generates plane schedules for routes involving Dhaka or Chittagong
- Generates train schedules for specific route IDs (1,2,3,4,7,8,9,10,13,14,33,34)
- Creates ClassCapacity entries for each schedule
- Uses realistic pricing (planes: 2000-5000, trains: 300-1000)

### 4. `regenerate-new-capacities.js`
**Regenerates ClassCapacity entries only for newly added ScheduleVehicles.**

```bash
node backend/scripts/regenerate-new-capacities.js
```

This script:
- Identifies schedule vehicles that don't have ClassCapacity entries yet
- Only processes new schedule vehicles (avoids reprocessing existing ones)
- Uses class IDs from the TicketClasses table dynamically
- Provides detailed progress and statistics

### 5. `run-populator.js`
**Regenerates ClassCapacity entries for ALL ScheduleVehicles (use sparingly).**

```bash
node backend/scripts/run-populator.js
```

This script recalculates capacity for all schedule vehicles based on their seat layouts.

## Prerequisites

1. **Database Setup**: Ensure your database is created and the schema is applied
2. **Environment Variables**: Make sure your `.env` file has the correct database credentials
3. **Dependencies**: Install required packages:
   ```bash
   npm install bcryptjs jsonwebtoken
   ```

## Usage Order

1. **First time setup**: Run `complete-population.js`
2. **Add more schedules**: Run `populate-trains-planes.js`
3. **Regenerate capacities for new schedules**: Run `regenerate-new-capacities.js`
4. **Regenerate all capacities (if needed)**: Run `run-populator.js`

## Expected Results

After running the complete population script, you should have:
- 14 vehicles (5 buses, 5 trains, 4 planes)
- 36 routes
- 7 ticket classes
- Schedules for July 10 - August 10, 2025
- ClassCapacity entries for all schedules
- Seat layouts for all vehicles

## Troubleshooting

- **Connection errors**: Check your `.env` file and database credentials
- **Missing tables**: Run the schema.sql file first
- **Permission errors**: Ensure your database user has INSERT/UPDATE permissions 