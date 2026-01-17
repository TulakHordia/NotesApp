#!/bin/bash

echo "🚀 Setting up My Notes Application..."
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    echo "Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker and Docker Compose found"
echo ""

# Create .env file for backend if it doesn't exist
if [ ! -f backend/.env ]; then
    echo "📝 Creating backend .env file..."
    cp backend/.env.example backend/.env

    # Generate random JWT secret
    JWT_SECRET=$(openssl rand -base64 32 2>/dev/null || cat /dev/urandom | tr -dc 'a-zA-Z0-9' | fold -w 32 | head -n 1)

    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/your_jwt_secret_key_change_this_in_production/$JWT_SECRET/" backend/.env
    else
        # Linux
        sed -i "s/your_jwt_secret_key_change_this_in_production/$JWT_SECRET/" backend/.env
    fi

    echo "✅ Backend .env file created with random JWT secret"
else
    echo "⚠️  Backend .env file already exists, skipping..."
fi

echo ""
echo "🐳 Building and starting Docker containers..."
docker-compose up -d --build

echo ""
echo "⏳ Waiting for database to be ready..."
sleep 10

echo ""
echo "📊 Running database migrations..."
docker exec notes-backend npm run migrate

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎉 Your notes application is running!"
echo ""
echo "📝 Access the app at: http://localhost"
echo "🔌 Backend API at: http://localhost:5000"
echo ""
echo "Next steps:"
echo "1. Open http://localhost in your browser"
echo "2. Create an account"
echo "3. Start taking notes!"
echo ""
echo "To stop the application:"
echo "  docker-compose down"
echo ""
echo "To view logs:"
echo "  docker-compose logs -f"
echo ""
