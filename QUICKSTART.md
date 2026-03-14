# INFOTESS Portal - Quick Start Guide

## 🚀 Getting Started

Your INFOTESS portal is now ready to use! It works in two modes:

### Mode 1: Offline (localStorage) - Works Immediately
- No setup required
- Data stored in browser localStorage
- Perfect for testing and development
- Works without internet connection

### Mode 2: Online (Firebase) - Cloud Database
- Requires Firebase setup (see README-FIREBASE.md)
- Data synced across all devices
- Real-time updates
- Scalable for production use

## 📁 File Structure

```
├── index.html              # Main public website
├── member/
│   └── index.html         # Member portal (login required)
├── admin/
│   └── index.html         # Admin console (login + passcode required)
├── script.js              # Main application logic
├── styles.css             # Styling
├── firebase-config.js     # Firebase configuration
├── firebase-db.js         # Firebase database operations
└── README-FIREBASE.md     # Firebase setup instructions
```

## 🔐 Default Credentials

### Admin Console Password
- Passcode: `0000`
- Change this in `script.js` (search for "0000")

### First Time Setup
1. Open `admin/index.html`
2. Enter passcode: `0000`
3. Click "Register" tab
4. Create your first admin account

## 📝 How to Use

### For Members:
1. Go to `member/index.html`
2. Register with your details
3. Login to view dashboard
4. Make payments and view history

### For Admins:
1. Go to `admin/index.html`
2. Enter passcode `0000`
3. Login or register
4. Manage members, payments, events, and gallery

### Public Website:
- `index.html` shows public information
- Displays events and gallery posted by admins
- Shows member statistics

## 🔧 Customization

### Change Admin Passcode
In `script.js`, find:
```javascript
if (password !== '0000') {
```
Replace `'0000'` with your desired passcode.

### Update Branding
- Replace `logo.jpg` with your logo
- Edit text in HTML files
- Modify colors in `styles.css` (`:root` section)

### Payment Amounts
In `member/index.html`, update the payment form:
```html
<input type="number" name="amount" min="1" step="0.01" required />
```

## 🌐 Deploying to Web

### Option 1: GitHub Pages (Free)
1. Create a GitHub repository
2. Upload all files
3. Go to Settings > Pages
4. Select main branch
5. Your site will be at: `https://username.github.io/repo-name`

### Option 2: Netlify (Free)
1. Go to [netlify.com](https://netlify.com)
2. Drag and drop your folder
3. Site deployed instantly!

### Option 3: Firebase Hosting (Free)
1. Setup Firebase (see README-FIREBASE.md)
2. Install Firebase CLI: `npm install -g firebase-tools`
3. Run: `firebase init hosting`
4. Run: `firebase deploy`

## 🔥 Enable Firebase (Optional)

Follow the detailed instructions in `README-FIREBASE.md` to:
1. Create a Firebase project
2. Enable Firestore and Storage
3. Update `firebase-config.js` with your credentials
4. Deploy and enjoy cloud sync!

## 📊 Features

✅ Member registration and login
✅ Admin console with passcode protection
✅ Payment tracking
✅ Event management
✅ Gallery/media posting
✅ Notice board
✅ Member statistics
✅ Password reset
✅ Data backup (localStorage mode)
✅ Responsive design
✅ Works offline

## 🆘 Troubleshooting

### "Firebase not available" in console
- This is normal if you haven't set up Firebase yet
- The app will use localStorage automatically

### Data not showing
- Check browser console (F12) for errors
- Clear browser cache and reload
- Make sure you're logged in

### Can't login
- Check email and password
- Try registering a new account
- Clear localStorage: `localStorage.clear()` in console

### Admin passcode not working
- Default is `0000`
- Check if you changed it in script.js

## 📞 Support

For issues or questions:
1. Check browser console (F12) for error messages
2. Review README-FIREBASE.md for Firebase setup
3. Verify all files are uploaded correctly

## 🎉 You're All Set!

Open `index.html` in your browser to get started!
