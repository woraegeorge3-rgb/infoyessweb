# Firebase Setup Instructions

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard

## Step 2: Enable Firestore Database

1. In Firebase Console, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select a location close to your users
5. Click "Enable"

## Step 3: Enable Firebase Storage (for images/videos)

1. Go to "Storage" in Firebase Console
2. Click "Get started"
3. Use default security rules for now
4. Click "Done"

## Step 4: Get Your Firebase Configuration

1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click the web icon (</>)
4. Register your app with a nickname
5. Copy the firebaseConfig object

## Step 5: Update firebase-config.js

Replace the placeholder values in `firebase-config.js` with your actual Firebase credentials:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

## Step 6: Update HTML Files

Add these script tags BEFORE your existing script tags in all HTML files:

```html
<!-- Firebase SDK -->
<script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-auth-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-storage-compat.js"></script>

<!-- Your Firebase Config -->
<script src="firebase-config.js"></script>
<script src="firebase-db.js"></script>
```

## Step 7: Firestore Security Rules

In Firebase Console > Firestore Database > Rules, update to:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read access to public collections
    match /events/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /gallery/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /settings/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Restrict member and admin data
    match /members/{document} {
      allow read, write: if request.auth != null;
    }
    
    match /admins/{document} {
      allow read, write: if request.auth != null;
    }
    
    match /payments/{document} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Step 8: Storage Security Rules

In Firebase Console > Storage > Rules:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Features

- **Automatic Fallback**: If Firebase is unavailable, the app automatically uses localStorage
- **Real-time Sync**: Multiple users can see updates in real-time
- **Cloud Storage**: Images and videos are stored in Firebase Storage
- **Scalable**: Can handle thousands of users

## Testing

1. Open your website in a browser
2. Open browser console (F12)
3. Look for "Firebase initialized successfully" message
4. Register a new member or admin
5. Check Firebase Console > Firestore Database to see the data

## Troubleshooting

- **"Firebase not available"**: Check that Firebase scripts are loaded before your app scripts
- **Permission denied**: Update Firestore security rules
- **CORS errors**: Make sure your domain is authorized in Firebase Console > Authentication > Settings
