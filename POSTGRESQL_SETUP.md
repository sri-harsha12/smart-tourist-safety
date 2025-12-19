# 🐘 PostgreSQL Setup Guide for Smart Tourist Safety System

## Step 1: Check if PostgreSQL is Installed

```powershell
# Check PostgreSQL version
psql --version
```

**If you see a version number:** PostgreSQL is installed ✅  
**If you get an error:** You need to install PostgreSQL ❌

---

## Step 2: Install PostgreSQL (If Not Installed)

### **Download PostgreSQL:**
1. Go to: https://www.postgresql.org/download/windows/
2. Download PostgreSQL installer (latest version)
3. Run the installer

### **Installation Steps:**
1. Click "Next" through the wizard
2. **Important:** Remember the password you set for the `postgres` user!
3. Default port: `5432` (keep this)
4. Click "Next" and finish installation

### **Verify Installation:**
```powershell
psql --version
```

---

## Step 3: Start PostgreSQL Service

### **Option A: Using Services (Recommended)**

1. Press `Win + R`
2. Type: `services.msc`
3. Press Enter
4. Find "postgresql-x64-XX" (where XX is version number)
5. Right-click → Start (if not running)
6. Right-click → Properties → Set "Startup type" to "Automatic"

### **Option B: Using Command Line**

```powershell
# Start PostgreSQL service
net start postgresql-x64-15  # Replace 15 with your version

# Check status
sc query postgresql-x64-15
```

### **Verify PostgreSQL is Running:**
```powershell
# This should connect without errors
psql -U postgres
```

---

## Step 4: Create Database for the Project

### **Method 1: Using psql (Command Line)**

```powershell
# Connect to PostgreSQL
psql -U postgres

# You'll be prompted for password (the one you set during installation)
```

Once connected, run these SQL commands:

```sql
-- Create the database
CREATE DATABASE tourist_safety;

-- Connect to the database
\c tourist_safety

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50) NOT NULL,
    department VARCHAR(100),
    active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Verify table was created
\dt

-- Exit psql
\q
```

### **Method 2: Using pgAdmin (GUI)**

1. Open pgAdmin (installed with PostgreSQL)
2. Connect to PostgreSQL server (use your password)
3. Right-click "Databases" → Create → Database
4. Name: `tourist_safety`
5. Click "Save"
6. Right-click on `tourist_safety` → Query Tool
7. Paste and run the SQL commands above

---

## Step 5: Configure Backend Database Connection

Edit `d:\projects\SIH\backend\.env`:

```env
# Database Configuration
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/tourist_safety

# Replace YOUR_PASSWORD with your PostgreSQL password
```

**Example:**
```env
DATABASE_URL=postgresql://postgres:mypassword123@localhost:5432/tourist_safety
```

---

## Step 6: Test Database Connection

```powershell
cd d:\projects\SIH\backend
node -e "const {Pool} = require('pg'); const pool = new Pool({connectionString: 'postgresql://postgres:YOUR_PASSWORD@localhost:5432/tourist_safety'}); pool.query('SELECT NOW()', (err, res) => {console.log(err ? err : '✅ Database connected!'); pool.end();});"
```

Replace `YOUR_PASSWORD` with your actual PostgreSQL password.

---

## Step 7: Create Police User in Database

Now that PostgreSQL is running, create the police user:

### **Update the script with your password:**

Edit `d:\projects\SIH\backend\create-user-db.js` (line 8):

```javascript
password: 'YOUR_POSTGRES_PASSWORD',  // Change this!
```

### **Run the script:**

```powershell
cd d:\projects\SIH\backend
node create-user-db.js
```

**Expected Output:**
```
✅ Police user created/updated successfully!

User Details:
{ id: '...', username: 'officer1', ... }

🔐 Login Credentials:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Username: officer1
Password: password123
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## Step 8: Login to Dashboard

1. Go to: `http://localhost:5173/login`
2. Enter:
   - **Username:** `officer1` (NOT email!)
   - **Password:** `password123`
3. Click "Access Dashboard"

---

## 🔧 Troubleshooting

### **"psql: command not found"**

Add PostgreSQL to PATH:
1. Find PostgreSQL bin folder (usually: `C:\Program Files\PostgreSQL\15\bin`)
2. Add to System PATH:
   - Right-click "This PC" → Properties
   - Advanced system settings → Environment Variables
   - Edit "Path" → Add PostgreSQL bin folder
   - Restart terminal

### **"password authentication failed"**

- You're using the wrong password
- Reset PostgreSQL password:
  ```powershell
  # Run as administrator
  psql -U postgres
  ALTER USER postgres PASSWORD 'newpassword';
  ```

### **"database does not exist"**

Create the database:
```powershell
psql -U postgres
CREATE DATABASE tourist_safety;
\q
```

### **PostgreSQL service won't start**

1. Check if port 5432 is in use:
   ```powershell
   netstat -ano | findstr :5432
   ```
2. Check PostgreSQL logs:
   - Location: `C:\Program Files\PostgreSQL\15\data\log`

### **Can't connect from backend**

1. Check `pg_hba.conf` file:
   - Location: `C:\Program Files\PostgreSQL\15\data\pg_hba.conf`
   - Add this line:
     ```
     host    all             all             127.0.0.1/32            md5
     ```
2. Restart PostgreSQL service

---

## 📊 Useful PostgreSQL Commands

```powershell
# Connect to PostgreSQL
psql -U postgres

# Connect to specific database
psql -U postgres -d tourist_safety

# List all databases
\l

# Connect to database
\c tourist_safety

# List all tables
\dt

# Describe table structure
\d users

# View all users
SELECT * FROM users;

# Exit psql
\q
```

---

## 🎯 Quick Reference

**PostgreSQL Service:**
- Start: `net start postgresql-x64-15`
- Stop: `net stop postgresql-x64-15`
- Status: `sc query postgresql-x64-15`

**Default Credentials:**
- Username: `postgres`
- Password: (set during installation)
- Port: `5432`
- Host: `localhost`

**Database Name:**
- `tourist_safety`

**Connection String Format:**
```
postgresql://username:password@host:port/database
```

---

## ✅ Verification Checklist

- [ ] PostgreSQL installed
- [ ] PostgreSQL service running
- [ ] Database `tourist_safety` created
- [ ] UUID extension enabled
- [ ] Users table created
- [ ] Backend `.env` configured
- [ ] Database connection tested
- [ ] Police user created
- [ ] Can login to dashboard

---

**You're all set! PostgreSQL is ready for the Smart Tourist Safety System.** 🎉
