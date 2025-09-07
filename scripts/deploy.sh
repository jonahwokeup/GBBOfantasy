#!/bin/bash

echo "🚀 GBBO Fantasy League - Deployment Script"
echo "=========================================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing git repository..."
    git init
    git add .
    git commit -m "Initial commit - GBBO Fantasy League"
fi

# Run tests
echo "🧪 Running tests..."
npm test
if [ $? -ne 0 ]; then
    echo "❌ Tests failed. Please fix them before deploying."
    exit 1
fi

# Build the project
echo "🔨 Building project..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Build failed. Please fix the issues before deploying."
    exit 1
fi

echo "✅ Build successful!"

# Check if we have a remote repository
if ! git remote | grep -q origin; then
    echo "📝 No remote repository found."
    echo "Please create a GitHub repository and add it as origin:"
    echo "git remote add origin https://github.com/yourusername/gbbo-fantasy.git"
    echo ""
    echo "Then run this script again."
    exit 1
fi

# Commit and push changes
echo "📤 Pushing to GitHub..."
git add .
git commit -m "Deploy: $(date)"
git push origin main

echo ""
echo "🎉 Code pushed to GitHub!"
echo ""
echo "Next steps:"
echo "1. Go to https://vercel.com/"
echo "2. Sign up/login with GitHub"
echo "3. Click 'New Project' and import your repository"
echo "4. Set up environment variables (see README.md)"
echo "5. Deploy!"
echo ""
echo "For database setup, you'll need:"
echo "- A PostgreSQL database (Neon, Supabase, or Railway)"
echo "- Environment variables configured in Vercel"
echo "- Run database migrations after deployment"
