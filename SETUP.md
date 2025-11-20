# Quick Setup Guide

## What Changed

### Recent Updates

1. **Migrated to Google Identity Services (GIS)**: The app now uses the new Google Identity Services library instead of the deprecated `gapi.auth2` library
2. **Configuration File**: Credentials are now loaded from a configuration file instead of hardcoded values, making it more secure and easier to manage
3. **Updated Scopes**: Added userinfo scopes to display user profile information

## Configuration File Location

Your credentials are now stored in: `.config/credentials.json`

This file is automatically ignored by git to prevent accidental commits of sensitive information.

## Current Configuration

The credentials from your `app.js` have been migrated to `.config/credentials.json`:
- Client ID: `830822580829-58ohcdlsbhklp80aho8pkp45qj9u13m7.apps.googleusercontent.com`
- API Key: `AIzaSyAuUUfcVyxRp7_pk1aJr312xWUWpRU4khg`

## Fixing the "Failed to Initialize" Error

The error you're seeing is likely due to one of these issues:

### 1. Authorized JavaScript Origins

Make sure your Google Cloud Console has the correct origins configured:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Navigate to **APIs & Services** > **Credentials**
4. Click on your OAuth 2.0 Client ID
5. Under **Authorized JavaScript origins**, add:
   - `https://localhost:5000`

### 2. Enable Google Drive API

Ensure the Google Drive API is enabled:

1. Go to **APIs & Services** > **Library**
2. Search for "Google Drive API"
3. Click **Enable** if not already enabled

### 3. OAuth Consent Screen

Make sure your OAuth consent screen is configured:

1. Go to **APIs & Services** > **OAuth consent screen**
2. Click on **"Data Access"** in the left sidebar (not "Branding")
3. Click **"ADD OR REMOVE SCOPES"**
4. Search for and add these scopes:
   - `https://www.googleapis.com/auth/drive` - Full Google Drive access
   - `https://www.googleapis.com/auth/userinfo.email` - View your email address
   - `https://www.googleapis.com/auth/userinfo.profile` - View your basic profile info
5. Click **"UPDATE"** and **"SAVE"**
6. Go to **"Audience"** in the sidebar and add test users if your app is in "Testing" mode

### 4. API Key Restrictions

If your API key has restrictions:

1. Go to **APIs & Services** > **Credentials**
2. Click on your API key
3. Under **API restrictions**, ensure "Google Drive API" is selected
4. Under **Website restrictions**, add `https://localhost:5000/*`

## Testing the Application

The server is currently running at: **https://localhost:5000**

1. Open your browser and navigate to `https://localhost:5000`
2. You'll see a security warning (because of the self-signed certificate)
3. Click "Advanced" and "Proceed to localhost"
4. The application should load
5. Check the browser console (F12) for any error messages

## Common Issues

### "Failed to load configuration"
- Make sure `.config/credentials.json` exists
- Verify it contains valid JSON

### "idpiframe_initialization_failed"
- This means cookies are blocked or the origin is not authorized
- Add `https://localhost:5000` to authorized JavaScript origins
- Make sure third-party cookies are enabled for testing

### "popup_closed_by_user"
- The sign-in popup was closed
- Try again and complete the sign-in process

### "access_denied"
- The user denied permission
- Sign in again and approve the permissions

## Environment Variables (Alternative Method)

If you prefer to use environment variables in a production environment:

1. Set up your build system to inject credentials
2. Add this to your HTML before loading `app.js`:

```html
<script>
  window.GOOGLE_DRIVE_CONFIG = {
    CLIENT_ID: 'your-client-id',
    API_KEY: 'your-api-key',
    DISCOVERY_DOCS: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
    SCOPES: 'https://www.googleapis.com/auth/drive'
  };
</script>
```

## Need Help?

1. Check the browser console for detailed error messages
2. Verify your credentials in `.config/credentials.json`
3. Ensure your Google Cloud Console settings match the requirements above
4. See `README.md` for full documentation
