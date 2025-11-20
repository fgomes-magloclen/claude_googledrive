# Google Drive Manager

A beautiful, feature-rich Google Drive file manager built with pure vanilla HTML5, CSS3, and JavaScript. Manage your Google Drive files with an intuitive interface that supports all essential operations.

## Features

- **Modern UI/UX**: Clean, responsive design that works on all devices
- **Authentication**: Secure Google OAuth 2.0 integration
- **File Operations**:
  - List and browse files and folders
  - Upload files (single or multiple)
  - Download files
  - Delete files and folders
  - Create new folders
  - Share files (opens Google Drive sharing)
- **Navigation**: Breadcrumb navigation for easy folder traversal
- **Search**: Real-time search functionality across your Drive
- **File Preview**: Visual file type icons
- **Notifications**: Toast notifications for all operations

## Setup Instructions

### Step 1: Create a Google Cloud Project

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Click on the project name at the top of the page

### Step 2: Enable Google Drive API

1. In the Google Cloud Console, navigate to **APIs & Services** > **Library**
2. Search for "Google Drive API"
3. Click on it and press **Enable**

### Step 3: Create OAuth 2.0 Credentials

1. Navigate to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. If prompted, configure the OAuth consent screen:
   - Choose **External** user type
   - Fill in the required fields (App name, User support email, Developer contact)
   - Add scopes: `https://www.googleapis.com/auth/drive`
   - Add test users if your app is not verified
   - Save and continue

4. Create OAuth client ID:
   - Application type: **Web application**
   - Name: "Google Drive Manager" (or any name you prefer)
   - Authorized JavaScript origins:
     - `http://localhost:8000` (for local testing)
     - Add your production domain when deploying
   - Authorized redirect URIs:
     - `http://localhost:8000` (for local testing)
     - Add your production domain when deploying

5. Click **Create**
6. Copy the **Client ID** that appears

### Step 4: Create API Key

1. In **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **API key**
3. Copy the API key
4. (Optional) Click **Restrict key** to add restrictions:
   - API restrictions: Select "Google Drive API"
   - HTTP referrers: Add your domain

### Step 5: Configure the Application

The application now supports loading credentials from a configuration file, which is more secure than hardcoding them.

#### Option 1: Using Configuration File (Recommended)

1. Copy the example configuration file:
   ```bash
   cp .config/credentials.json.example .config/credentials.json
   ```

2. Edit `.config/credentials.json` with your credentials:
   ```json
   {
     "client_id": "YOUR_CLIENT_ID.apps.googleusercontent.com",
     "api_key": "YOUR_API_KEY",
     "discovery_docs": [
       "https://www.googleapis.com/discovery/v1/apis/drive/v3/rest"
     ],
     "scopes": "https://www.googleapis.com/auth/drive"
   }
   ```

3. Replace:
   - `YOUR_CLIENT_ID` with your OAuth 2.0 Client ID
   - `YOUR_API_KEY` with your API Key

**Note**: The `.config/credentials.json` file is already in `.gitignore` to prevent accidental commits.

#### Option 2: Using Environment Variables (Advanced)

For server-side rendering or when using a build system, you can set credentials via environment variables by adding this to your HTML before loading `app.js`:

```html
<script>
  window.GOOGLE_DRIVE_CONFIG = {
    CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    API_KEY: process.env.GOOGLE_API_KEY,
    DISCOVERY_DOCS: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
    SCOPES: 'https://www.googleapis.com/auth/drive'
  };
</script>
```

### Step 6: Run the Application

#### Option 1: Using Python (Recommended)

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

#### Option 2: Using Node.js

```bash
# Install http-server globally
npm install -g http-server

# Run the server
http-server -p 8000
```

#### Option 3: Using PHP

```bash
php -S localhost:8000
```

#### Option 4: Using VS Code Live Server

1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

### Step 7: Access the Application

1. Open your browser and navigate to `http://localhost:8000`
2. Click "Sign in with Google"
3. Authorize the application to access your Google Drive
4. Start managing your files!

## Usage

### Navigation
- Click on folders to navigate into them
- Use the breadcrumb at the top to navigate back
- Click "My Drive" to return to the root folder

### Uploading Files
- Click the "Upload File" button
- Select one or more files from your computer
- Files will be uploaded to the current folder

### Creating Folders
- Click the "New Folder" button
- Enter a folder name
- Click "Create"

### Downloading Files
- Click the download icon next to any file
- The file will be downloaded to your default downloads folder

### Sharing Files
- Click the share icon next to any file
- A new tab will open with Google Drive's sharing interface

### Deleting Files/Folders
- Click the delete icon (trash can) next to any file or folder
- Confirm the deletion in the popup

### Searching
- Type in the search box at the top
- Results will appear as you type (with a 500ms debounce)
- Clear the search box to return to the current folder view

## Project Structure

```
google-drive-manager/
│
├── .config/
│   ├── credentials.json.example    # Example configuration file
│   └── credentials.json            # Your credentials (git-ignored)
├── index.html                      # Main HTML structure
├── styles.css                      # All styling and animations
├── app.js                         # JavaScript logic and API integration
├── config.js                      # Configuration loader
├── .gitignore                     # Git ignore file
└── README.md                      # This file
```

## Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with flexbox and grid
- **JavaScript (ES6+)**: Vanilla JavaScript with async/await
- **Google Drive API v3**: File management
- **Google Identity Platform**: OAuth 2.0 authentication

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Opera

## Security Notes

1. **Never commit your API credentials**: The `.config/credentials.json` file is git-ignored by default to prevent accidental commits
2. **Keep credentials secure**: Never share your `client_id`, `api_key`, or `client_secret` publicly
3. **Use HTTPS in production**: Always use HTTPS in production environments
4. **Restrict API keys**: Add HTTP referrer restrictions to your API key in Google Cloud Console
5. **OAuth consent screen**: Complete the OAuth consent screen verification for production use
6. **Client secret**: The `client_secret` should NEVER be used in client-side code. It's only needed for server-side OAuth flows
7. **Environment variables**: For production deployments, consider using environment variables through your build system

## Troubleshooting

### "Failed to load configuration"
- Make sure `.config/credentials.json` exists and contains valid JSON
- Verify the file has the correct structure with `client_id` and `api_key` fields
- Check browser console for detailed error messages
- Make sure you're running the app through a web server (configuration loading requires HTTP/HTTPS)

### "Error initializing Google Drive API"
- Check that you've enabled the Google Drive API in Google Cloud Console
- Verify your API key is correct in `.config/credentials.json`
- Check browser console for detailed error messages
- Ensure your Client ID is for a "Web application" type OAuth client

### "Sign in failed"
- Verify your OAuth 2.0 Client ID is correct
- Check that your origin URL is in the authorized JavaScript origins (e.g., `http://localhost:8000`)
- Make sure the redirect URIs match your server URL
- Clear browser cache and cookies, then try again
- If testing locally, ensure you're using `localhost` not `127.0.0.1`

### "Failed to load files"
- Check that you've granted the necessary permissions when signing in
- Verify you're signed in correctly
- Check browser console for detailed error messages
- Try signing out and signing in again

### CORS Errors
- Make sure you're running the app through a web server (not file://)
- Verify your origin is added to authorized JavaScript origins in Google Cloud Console
- Check that the URL in your browser matches the authorized origin exactly (including port number)

## Future Enhancements

Potential features to add:
- Drag and drop file upload
- Batch operations (select multiple files)
- File preview modal
- Sort files by name, date, size
- Grid/list view toggle
- File/folder renaming
- Move files between folders
- Starred files view
- Recent files view
- Storage quota display

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Feel free to submit issues and pull requests.

## Support

For issues related to the Google Drive API, consult the [official documentation](https://developers.google.com/drive/api/v3/about-sdk).

For issues with this application, please create an issue in the repository.
