#!/bin/bash

# Smart Tourist Safety Monitoring System - Quick Start Script
# This script helps you get started quickly

echo "🚀 Smart Tourist Safety Monitoring System - Quick Start"
echo "========================================================"
echo ""

# Check if Docker is installed
if command -v docker &> /dev/null; then
    echo "✅ Docker is installed"
    DOCKER_AVAILABLE=true
else
    echo "❌ Docker is not installed"
    DOCKER_AVAILABLE=false
fi

# Check if Node.js is installed
if command -v node &> /dev/null; then
    echo "✅ Node.js is installed ($(node --version))"
    NODE_AVAILABLE=true
else
    echo "❌ Node.js is not installed"
    NODE_AVAILABLE=false
fi

# Check if Python is installed
if command -v python &> /dev/null || command -v python3 &> /dev/null; then
    PYTHON_CMD=$(command -v python3 || command -v python)
    echo "✅ Python is installed ($($PYTHON_CMD --version))"
    PYTHON_AVAILABLE=true
else
    echo "❌ Python is not installed"
    PYTHON_AVAILABLE=false
fi

echo ""
echo "Choose your setup method:"
echo "1. Docker Compose (Recommended - requires Docker)"
echo "2. Manual Setup (requires Node.js, Python, PostgreSQL, MongoDB, Redis)"
echo "3. Backend Only (requires Node.js, PostgreSQL)"
echo "4. Exit"
echo ""

read -p "Enter your choice (1-4): " choice

case $choice in
    1)
        if [ "$DOCKER_AVAILABLE" = true ]; then
            echo ""
            echo "🐳 Starting with Docker Compose..."
            echo ""
            
            # Check if .env file exists
            if [ ! -f .env ]; then
                echo "Creating .env file from template..."
                cat > .env << EOF
# Database Passwords
POSTGRES_PASSWORD=tourist_safety_2024
MONGO_PASSWORD=tourist_safety_2024

# JWT Secret (change in production!)
JWT_SECRET=your_jwt_secret_key_min_32_characters_long

# External API Keys (add your own)
MAPBOX_TOKEN=your_mapbox_token_here
GOOGLE_MAPS_API_KEY=your_google_maps_key_here
TWILIO_ACCOUNT_SID=your_twilio_sid_here
TWILIO_AUTH_TOKEN=your_twilio_token_here
EOF
                echo "✅ Created .env file"
                echo "⚠️  Please edit .env and add your API keys"
                echo ""
            fi
            
            echo "Starting all services..."
            docker-compose up -d
            
            echo ""
            echo "✅ Services started!"
            echo ""
            echo "Access the services at:"
            echo "  - Backend API: http://localhost:5000"
            echo "  - Dashboard: http://localhost:3000"
            echo "  - AI Engine: http://localhost:8000"
            echo "  - PostgreSQL: localhost:5432"
            echo "  - MongoDB: localhost:27017"
            echo "  - Redis: localhost:6379"
            echo ""
            echo "To view logs: docker-compose logs -f"
            echo "To stop: docker-compose down"
        else
            echo "❌ Docker is not available. Please install Docker first."
        fi
        ;;
        
    2)
        echo ""
        echo "📦 Manual Setup"
        echo ""
        
        if [ "$NODE_AVAILABLE" = false ] || [ "$PYTHON_AVAILABLE" = false ]; then
            echo "❌ Node.js and Python are required for manual setup"
            exit 1
        fi
        
        echo "This will set up:"
        echo "  1. Backend API"
        echo "  2. AI Engine"
        echo "  3. Dashboard"
        echo ""
        echo "⚠️  Make sure you have PostgreSQL, MongoDB, and Redis running!"
        echo ""
        
        read -p "Continue? (y/n): " confirm
        if [ "$confirm" = "y" ]; then
            # Setup backend
            echo ""
            echo "Setting up Backend..."
            cd backend
            npm install
            if [ ! -f .env ]; then
                cp .env.example .env
                echo "✅ Created backend/.env - Please configure it"
            fi
            cd ..
            
            # Setup AI engine
            echo ""
            echo "Setting up AI Engine..."
            cd ai-engine
            $PYTHON_CMD -m venv venv
            source venv/bin/activate || . venv/Scripts/activate
            pip install -r requirements.txt
            cd ..
            
            # Setup dashboard
            echo ""
            echo "Setting up Dashboard..."
            cd dashboard
            npm install
            cd ..
            
            echo ""
            echo "✅ Setup complete!"
            echo ""
            echo "To start services:"
            echo "  Backend: cd backend && npm run dev"
            echo "  AI Engine: cd ai-engine && source venv/bin/activate && python src/app.py"
            echo "  Dashboard: cd dashboard && npm run dev"
        fi
        ;;
        
    3)
        if [ "$NODE_AVAILABLE" = false ]; then
            echo "❌ Node.js is required"
            exit 1
        fi
        
        echo ""
        echo "🔧 Setting up Backend Only..."
        echo ""
        
        cd backend
        npm install
        
        if [ ! -f .env ]; then
            cp .env.example .env
            echo "✅ Created .env file"
            echo "⚠️  Please edit backend/.env with your database credentials"
        fi
        
        echo ""
        echo "✅ Backend setup complete!"
        echo ""
        echo "To start: cd backend && npm run dev"
        echo "API will be available at: http://localhost:5000"
        ;;
        
    4)
        echo "Exiting..."
        exit 0
        ;;
        
    *)
        echo "Invalid choice"
        exit 1
        ;;
esac

echo ""
echo "📚 For more information, see:"
echo "  - SETUP.md - Detailed setup guide"
echo "  - BUILD_STATUS.md - What's built and next steps"
echo "  - README.md - Project overview"
echo ""
echo "Happy coding! 🎉"
