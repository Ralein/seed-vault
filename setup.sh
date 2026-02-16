#!/bin/bash

echo "🌱 SEEDVAULT Setup Utility"
echo "--------------------------"

# Frontend dependencies
echo "📦 Installing Frontend Dependencies (npm)..."
npm install

# Backend dependencies
echo "🐍 Installing Backend Dependencies (pip)..."
if command -v pip3 &> /dev/null
then
    pip3 install -r backend/requirements.txt
elif command -v pip &> /dev/null
then
    pip install -r backend/requirements.txt
else
    echo "❌ pip not found. Please install Python and pip."
fi

echo "--------------------------"
echo "✅ Setup Complete!"
echo "🚀 Run 'npm run dev' to start the application."
