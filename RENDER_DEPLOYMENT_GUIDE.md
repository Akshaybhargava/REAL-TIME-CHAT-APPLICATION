# 🌐 Deploy to Render.com (Heroku Alternative)

## Why Render.com?
- ✅ **No credit card required**
- ✅ **Free tier available**
- ✅ **Easy deployment**
- ✅ **Automatic HTTPS**
- ✅ **Git-based deployment**

## 🚀 Step-by-Step Deployment

### Step 1: Create Render Account
1. Go to https://render.com
2. Sign up with GitHub, GitLab, or email
3. No credit card required!

### Step 2: Push to GitHub
```bash
# Create GitHub repository (if you haven't already)
# Go to github.com and create a new repository

# Add GitHub as remote
git remote add origin https://github.com/yourusername/your-repo-name.git

# Push your code
git push -u origin master
```

### Step 3: Create Web Service on Render
1. **Login to Render Dashboard**
2. **Click "New +" → "Web Service"**
3. **Connect your GitHub repository**
4. **Configure the service**:
   - **Name**: `akshay-chat-app`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: `Free`

### Step 4: Set Environment Variables
In Render dashboard, add these environment variables:
```
NODE_ENV=production
JWT_SECRET=your-super-long-random-secret-key-here
MONGODB_URI=your-mongodb-atlas-connection-string
```

### Step 5: Deploy
- Render will automatically deploy when you push to GitHub
- Your app will be available at: `https://your-app-name.onrender.com`

## 🗄️ MongoDB Atlas Setup (Same as Before)
1. Create account at https://www.mongodb.com/atlas
2. Create free cluster
3. Configure network access (0.0.0.0/0)
4. Get connection string
5. Add to Render environment variables

## ✅ Advantages of Render
- **Free tier**: 750 hours/month
- **Automatic deployments**: Push to GitHub = auto deploy
- **HTTPS included**: SSL certificates automatic
- **No sleep time**: Unlike Heroku free tier
- **Easy scaling**: When you need it later

## 🔄 Making Updates
Just push to GitHub:
```bash
git add .
git commit -m "Update app"
git push origin master
```
Render will automatically redeploy!
