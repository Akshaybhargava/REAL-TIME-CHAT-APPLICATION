# Heroku Deployment Steps

## Prerequisites
✅ Heroku CLI installed
✅ Git repository initialized
✅ Application prepared for deployment

## Step 1: Login to Heroku
```bash
heroku login
```
This will open a browser window for you to login to your Heroku account.

## Step 2: Create Heroku App
```bash
heroku create your-chat-app-name
```
Replace `your-chat-app-name` with a unique name for your app.

## Step 3: Set Environment Variables
```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
```

## Step 4: Set up MongoDB Atlas (Required for Production)
1. Go to https://www.mongodb.com/atlas
2. Create a free account and cluster
3. Get your connection string
4. Set it in Heroku:
```bash
heroku config:set MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/chatapp?retryWrites=true&w=majority"
```

## Step 5: Deploy to Heroku
```bash
git push heroku master
```

## Step 6: Open Your App
```bash
heroku open
```

## Troubleshooting Commands
```bash
# View logs
heroku logs --tail

# Check app status
heroku ps

# Restart app
heroku restart

# View config vars
heroku config
```

## Important Notes
- Make sure your MongoDB Atlas cluster allows connections from anywhere (0.0.0.0/0) for Heroku
- The JWT_SECRET should be a long, random string in production
- Your app will be available at: https://your-app-name.herokuapp.com
