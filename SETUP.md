# Smart Tourist Safety Monitoring & Incident Response System

## 🚀 Quick Start Guide

This guide will help you set up and run the complete Smart Tourist Safety Monitoring System.

## 📋 Prerequisites

### Required Software
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **Python** (v3.9 or higher) - [Download](https://www.python.org/)
- **PostgreSQL** (v14 or higher) - [Download](https://www.postgresql.org/)
- **MongoDB** (v6 or higher) - [Download](https://www.mongodb.com/)
- **Redis** (v7 or higher) - [Download](https://redis.io/)
- **Ganache** (for local blockchain) - [Download](https://trufflesuite.com/ganache/)

### Optional
- **Docker** & **Docker Compose** (recommended for easy setup)
- **React Native CLI** (for mobile app development)
- **Android Studio** / **Xcode** (for mobile app testing)

## 🏗️ Project Structure

```
SIH/
├── backend/          # Node.js/Express API server
├── ai-engine/        # Python AI/ML anomaly detection
├── mobile-app/       # React Native mobile application
├── dashboard/        # React.js web dashboard
├── blockchain/       # Solidity smart contracts
├── infrastructure/   # Docker, Kubernetes configs
└── docs/            # Documentation
```

## 🔧 Installation

### 1. Backend API Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
copy .env.example .env

# Edit .env with your configuration
# Set database credentials, API keys, etc.

# Initialize database
npm run init-db

# Start development server
npm run dev
```

The backend API will run on `http://localhost:5000`

### 2. AI Engine Setup

```bash
cd ai-engine

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Train initial models (optional)
python src/train_models.py

# Start AI service
python src/app.py
```

The AI engine will run on `http://localhost:8000`

### 3. Mobile App Setup

```bash
cd mobile-app

# Install dependencies
npm install

# Install iOS pods (Mac only)
cd ios && pod install && cd ..

# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS (Mac only)
npm run ios
```

### 4. Dashboard Setup

```bash
cd dashboard

# Install dependencies
npm install

# Start development server
npm run dev
```

The dashboard will run on `http://localhost:3000`

### 5. Blockchain Setup

```bash
cd blockchain

# Install Truffle globally
npm install -g truffle

# Install dependencies
npm install

# Start Ganache (local blockchain)
# Or use Ganache GUI

# Compile contracts
truffle compile

# Deploy contracts
truffle migrate --network development

# Note the contract addresses for backend configuration
```

## 🐳 Docker Setup (Recommended)

For a quick all-in-one setup using Docker:

```bash
# From project root
docker-compose up -d

# This will start:
# - PostgreSQL database
# - MongoDB database
# - Redis cache
# - Backend API
# - AI Engine
# - Dashboard
```

## 📊 Database Setup

### PostgreSQL

```sql
-- Create database
CREATE DATABASE tourist_safety;

-- Create user
CREATE USER tourist_admin WITH PASSWORD 'your_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE tourist_safety TO tourist_admin;
```

The backend will automatically create tables on first run.

### MongoDB

MongoDB will automatically create collections as needed. No manual setup required.

## 🔑 Environment Configuration

### Backend (.env)

```env
NODE_ENV=development
PORT=5000

# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=tourist_safety
POSTGRES_USER=tourist_admin
POSTGRES_PASSWORD=your_password

MONGODB_URI=mongodb://localhost:27017/tourist_safety

REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your_secret_key_min_32_chars
JWT_EXPIRE=7d

# Blockchain
BLOCKCHAIN_NETWORK=http://localhost:7545
BLOCKCHAIN_CONTRACT_ADDRESS=0x...

# External Services
MAPBOX_TOKEN=your_mapbox_token
GOOGLE_MAPS_API_KEY=your_google_maps_key
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
```

### Mobile App

Edit `mobile-app/src/config/api.js`:

```javascript
export const API_URL = 'http://localhost:5000/api';
export const WS_URL = 'http://localhost:5001';
```

### Dashboard

Edit `dashboard/src/config.js`:

```javascript
export const API_URL = 'http://localhost:5000/api';
export const WS_URL = 'http://localhost:5001';
export const MAPBOX_TOKEN = 'your_mapbox_token';
```

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test
```

### AI Engine Tests

```bash
cd ai-engine
pytest tests/
```

### Mobile App Tests

```bash
cd mobile-app
npm test
```

## 📱 Mobile App Features

- **Tourist Registration** with blockchain-based digital ID
- **Real-time Location Tracking** with geo-fencing
- **Safety Score Display** with live updates
- **Panic Button** for emergencies
- **Itinerary Management**
- **Multi-language Support** (English, Hindi, Bengali, Tamil, etc.)
- **Offline Mode** for areas with poor connectivity

## 🖥️ Dashboard Features

- **Real-time Heatmap** showing tourist locations
- **Alert Management** with priority-based filtering
- **Tourist Registry** with search and filters
- **Automated E-FIR Generation**
- **Analytics & Reports**
- **Live Notifications**

## 🤖 AI Features

- **Location Dropoff Detection** (Isolation Forest)
- **Inactivity Detection** (Time-based rules)
- **Route Deviation Detection** (Haversine distance)
- **Behavior Anomaly Detection** (LSTM Autoencoder)
- **Risk Score Prediction** (Random Forest)

## 🔐 Security Features

- **AES-256 Encryption** for data at rest
- **TLS 1.3** for data in transit
- **JWT Authentication** with refresh tokens
- **Role-Based Access Control** (RBAC)
- **Rate Limiting** to prevent abuse
- **Blockchain Verification** for identity
- **Zero-Knowledge Proofs** for privacy

## 📖 API Documentation

Once the backend is running, visit:
- **Swagger UI**: `http://localhost:5000/api-docs`
- **Postman Collection**: `docs/api/postman_collection.json`

## 🚨 Troubleshooting

### Backend won't start
- Check if PostgreSQL is running: `pg_isready`
- Check if MongoDB is running: `mongosh`
- Check if Redis is running: `redis-cli ping`
- Verify .env file has correct credentials

### Mobile app build fails
- Clear cache: `npm start -- --reset-cache`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- For Android: Clean build `cd android && ./gradlew clean`

### AI engine errors
- Ensure Python 3.9+ is installed
- Reinstall dependencies: `pip install -r requirements.txt --force-reinstall`
- Check if models directory exists: `mkdir -p models`

### Database connection errors
- Verify database is running
- Check firewall settings
- Verify credentials in .env file

## 📚 Additional Resources

- [System Architecture](docs/architecture/system-architecture.md)
- [Dashboard Guide](docs/architecture/dashboard-police-system.md)
- [Security & Privacy](docs/architecture/data-privacy-security.md)
- [API Reference](docs/api-specs/api-documentation.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 👥 Team

SIH 2024 Team - Smart Tourist Safety Monitoring System

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Email: support@touristsafety.gov.in
- Documentation: [docs/](docs/)

---

**Note**: This is a development setup guide. For production deployment, refer to `docs/deployment/production-setup.md`
