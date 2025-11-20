// Application State
let currentFolderId = 'root';
let folderStack = [{ id: 'root', name: 'My Drive' }];
let searchTimeout = null;
let tokenClient;
let accessToken = null;
let gapiInitialized = false;

// Initialize the application
async function initApp() {
    try {
        // Load configuration first
        await window.configLoader.load();

        // Initialize Google API client
        gapi.load('client', initializeGapiClient);
    } catch (error) {
        console.error('Error loading configuration:', error);
        showToast('Failed to load configuration: ' + error.message, 'error');

        // Show configuration error in welcome screen
        const welcomeScreen = document.getElementById('welcomeScreen');
        const welcomeContent = welcomeScreen.querySelector('.welcome-content');
        if (welcomeContent) {
            const errorDiv = document.createElement('div');
            errorDiv.style.cssText = 'background: #fee; border: 1px solid #fcc; padding: 15px; border-radius: 8px; margin-top: 20px; color: #c33;';
            errorDiv.innerHTML = `
                <h4 style="margin: 0 0 10px 0;">Configuration Error</h4>
                <p style="margin: 0; font-size: 14px;">${error.message}</p>
                <p style="margin: 10px 0 0 0; font-size: 13px;">Please create <code>.config/credentials.json</code> with your Google API credentials.</p>
            `;
            welcomeContent.appendChild(errorDiv);
        }
    }
}

// Initialize the Google API client (new GIS method)
async function initializeGapiClient() {
    try {
        const config = window.configLoader.getConfig();

        if (!config) {
            throw new Error('Configuration not loaded');
        }

        await gapi.client.init({
            apiKey: config.apiKey,
            discoveryDocs: config.discoveryDocs,
        });

        gapiInitialized = true;
        console.log('GAPI client initialized successfully');

        // Initialize Google Identity Services token client
        initializeGisClient();

        // Setup event listeners
        setupEventListeners();
    } catch (error) {
        console.error('Error initializing GAPI client:', error);
        showToast('Failed to initialize Google Drive API: ' + error.message, 'error');
    }
}

// Initialize Google Identity Services client
function initializeGisClient() {
    try {
        const config = window.configLoader.getConfig();

        tokenClient = google.accounts.oauth2.initTokenClient({
            client_id: config.clientId,
            scope: config.scopes,
            callback: (response) => {
                if (response.error !== undefined) {
                    console.error('Error getting token:', response);
                    showToast('Authentication failed: ' + response.error, 'error');
                    return;
                }

                accessToken = response.access_token;
                updateSigninStatus(true);
                loadFiles();
            },
        });

        console.log('GIS client initialized successfully');
    } catch (error) {
        console.error('Error initializing GIS client:', error);
        showToast('Failed to initialize authentication: ' + error.message, 'error');
    }
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('authButton').addEventListener('click', handleAuthClick);
    document.getElementById('signInBtn').addEventListener('click', handleAuthClick);
    document.getElementById('createFolderBtn').addEventListener('click', showFolderModal);
    document.getElementById('closeFolderModal').addEventListener('click', hideFolderModal);
    document.getElementById('cancelFolderBtn').addEventListener('click', hideFolderModal);
    document.getElementById('confirmCreateFolderBtn').addEventListener('click', createFolder);
    document.getElementById('fileInput').addEventListener('change', handleFileUpload);
    document.getElementById('searchInput').addEventListener('input', handleSearch);

    // Close modal on outside click
    document.getElementById('folderModal').addEventListener('click', (e) => {
        if (e.target.id === 'folderModal') {
            hideFolderModal();
        }
    });

    // Handle Enter key in folder name input
    document.getElementById('folderNameInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            createFolder();
        }
    });
}

// Update UI based on sign-in status
function updateSigninStatus(isSignedIn) {
    const authButton = document.getElementById('authButton');
    const welcomeScreen = document.getElementById('welcomeScreen');
    const mainContent = document.getElementById('mainContent');
    const userInfo = document.getElementById('userInfo');

    if (isSignedIn) {
        authButton.textContent = 'Sign Out';
        welcomeScreen.style.display = 'none';
        mainContent.style.display = 'block';

        // Set the access token for gapi client
        gapi.client.setToken({ access_token: accessToken });

        // Try to get user info from Google
        getUserInfo();

        userInfo.style.display = 'flex';
    } else {
        authButton.textContent = 'Sign in with Google';
        welcomeScreen.style.display = 'flex';
        mainContent.style.display = 'none';
        userInfo.style.display = 'none';

        // Clear token
        if (gapi.client.getToken()) {
            gapi.client.setToken(null);
        }
        accessToken = null;
    }
}

// Get user information
async function getUserInfo() {
    try {
        // Fetch user info from Google's userinfo endpoint
        const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });

        if (response.ok) {
            const userInfo = await response.json();
            document.getElementById('userName').textContent = userInfo.name || 'User';
            if (userInfo.picture) {
                document.getElementById('userAvatar').src = userInfo.picture;
            }
        }
    } catch (error) {
        console.error('Error fetching user info:', error);
        document.getElementById('userName').textContent = 'User';
    }
}

// Handle authentication
function handleAuthClick() {
    if (accessToken) {
        // Sign out
        google.accounts.oauth2.revoke(accessToken, () => {
            console.log('Token revoked');
        });
        updateSigninStatus(false);
    } else {
        // Request access token
        tokenClient.requestAccessToken({ prompt: 'consent' });
    }
}

// Load files from Google Drive
async function loadFiles(folderId = currentFolderId, searchQuery = '') {
    const filesList = document.getElementById('filesList');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const emptyState = document.getElementById('emptyState');

    filesList.innerHTML = '';
    loadingIndicator.style.display = 'flex';
    emptyState.style.display = 'none';

    try {
        let query = `'${folderId}' in parents and trashed=false`;

        if (searchQuery) {
            query = `name contains '${searchQuery}' and trashed=false`;
        }

        const response = await gapi.client.drive.files.list({
            q: query,
            fields: 'files(id, name, mimeType, modifiedTime, size, owners, iconLink, thumbnailLink)',
            orderBy: 'folder,name',
            pageSize: 100
        });

        const files = response.result.files;
        loadingIndicator.style.display = 'none';

        if (files && files.length > 0) {
            files.forEach(file => renderFileItem(file));
        } else {
            emptyState.style.display = 'flex';
        }
    } catch (error) {
        console.error('Error loading files:', error);
        loadingIndicator.style.display = 'none';
        showToast('Failed to load files', 'error');
    }
}

// Render a single file item
function renderFileItem(file) {
    const filesList = document.getElementById('filesList');
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';

    const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
    const icon = getFileIcon(file.mimeType);
    const size = file.size ? formatFileSize(file.size) : '-';
    const owner = file.owners ? file.owners[0].displayName : 'Unknown';
    const modified = formatDate(file.modifiedTime);

    fileItem.innerHTML = `
        <div class="file-name">
            ${icon}
            <span>${escapeHtml(file.name)}</span>
        </div>
        <div class="file-info">${escapeHtml(owner)}</div>
        <div class="file-info">${modified}</div>
        <div class="file-info">${size}</div>
        <div class="file-actions">
            ${isFolder ? '' : `
                <button class="btn btn-icon btn-secondary" onclick="downloadFile('${file.id}', '${escapeHtml(file.name)}')" title="Download">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M8 12L3 7h3V1h4v6h3L8 12z"/>
                        <path d="M1 14h14v2H1v-2z"/>
                    </svg>
                </button>
            `}
            <button class="btn btn-icon btn-secondary" onclick="shareFile('${file.id}')" title="Share">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M13 10a3 3 0 00-2.236.997l-3.868-2.322a3 3 0 000-1.35l3.868-2.322A3 3 0 1010 3a3 3 0 00.236 1.147L6.368 6.469a3 3 0 100 3.062l3.868 2.322A3 3 0 1013 10z"/>
                </svg>
            </button>
            <button class="btn btn-icon btn-danger" onclick="deleteFile('${file.id}', '${escapeHtml(file.name)}')" title="Delete">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M3 4v10a2 2 0 002 2h6a2 2 0 002-2V4M2 4h12M10 4V2H6v2"/>
                </svg>
            </button>
        </div>
    `;

    // Add click handler for folders
    if (isFolder) {
        fileItem.addEventListener('click', (e) => {
            if (!e.target.closest('.file-actions')) {
                navigateToFolder(file.id, file.name);
            }
        });
        fileItem.style.cursor = 'pointer';
    }

    filesList.appendChild(fileItem);
}

// Get icon based on file MIME type
function getFileIcon(mimeType) {
    let iconClass = 'icon-default';
    let iconPath = '';

    if (mimeType === 'application/vnd.google-apps.folder') {
        iconClass = 'icon-folder';
        iconPath = 'M3 4a2 2 0 012-2h3.5a1 1 0 01.707.293l1 1A1 1 0 0011 4h4a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V4z';
    } else if (mimeType.includes('document') || mimeType.includes('text')) {
        iconClass = 'icon-document';
        iconPath = 'M4 2h8l4 4v10a2 2 0 01-2 2H4a2 2 0 01-2-2V4a2 2 0 012-2zm8 0v4h4';
    } else if (mimeType.includes('spreadsheet')) {
        iconClass = 'icon-spreadsheet';
        iconPath = 'M3 3h14a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V4a1 1 0 011-1zm1 2v3h4V5H4zm6 0v3h6V5h-6zM4 10v3h4v-3H4zm6 0v3h6v-3h-6z';
    } else if (mimeType.includes('presentation')) {
        iconClass = 'icon-presentation';
        iconPath = 'M2 4a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2 2h-5v2h2v2H7v-2h2v-2H4a2 2 0 01-2-2V4z';
    } else if (mimeType.includes('image')) {
        iconClass = 'icon-image';
        iconPath = 'M3 3h14a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V4a1 1 0 011-1zm2 4a1 1 0 100-2 1 1 0 000 2zm12 7l-4-4-6 6H3l4-4 4 4h6z';
    } else if (mimeType.includes('video')) {
        iconClass = 'icon-video';
        iconPath = 'M3 4a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V4zm4 2v4l4-2-4-2z';
    } else if (mimeType.includes('audio')) {
        iconClass = 'icon-audio';
        iconPath = 'M9 2v12a3 3 0 11-2-2.83V4H5V2h4zm6 2v8h-2V4h2zM3 8v4H1V8h2z';
    } else if (mimeType.includes('pdf')) {
        iconClass = 'icon-pdf';
        iconPath = 'M4 2h8l4 4v10a2 2 0 01-2 2H4a2 2 0 01-2-2V4a2 2 0 012-2zm2 8v4h1v-1h1a1 1 0 100-2H7v-1h2V9H6z';
    } else {
        iconPath = 'M4 2h8l4 4v10a2 2 0 01-2 2H4a2 2 0 01-2-2V4a2 2 0 012-2z';
    }

    return `<svg class="file-icon ${iconClass}" viewBox="0 0 20 20" fill="currentColor"><path d="${iconPath}"/></svg>`;
}

// Navigate to a folder
function navigateToFolder(folderId, folderName) {
    currentFolderId = folderId;
    folderStack.push({ id: folderId, name: folderName });
    updateBreadcrumb();
    loadFiles(folderId);
}

// Update breadcrumb navigation
function updateBreadcrumb() {
    const breadcrumb = document.getElementById('breadcrumb');
    breadcrumb.innerHTML = '';

    folderStack.forEach((folder, index) => {
        const item = document.createElement('span');
        item.className = 'breadcrumb-item';
        item.textContent = folder.name;

        if (index === folderStack.length - 1) {
            item.classList.add('active');
        } else {
            item.addEventListener('click', () => {
                folderStack = folderStack.slice(0, index + 1);
                currentFolderId = folder.id;
                updateBreadcrumb();
                loadFiles(folder.id);
            });
        }

        breadcrumb.appendChild(item);
    });
}

// Show folder creation modal
function showFolderModal() {
    const modal = document.getElementById('folderModal');
    const input = document.getElementById('folderNameInput');
    input.value = '';
    modal.classList.add('active');
    input.focus();
}

// Hide folder creation modal
function hideFolderModal() {
    const modal = document.getElementById('folderModal');
    modal.classList.remove('active');
}

// Create a new folder
async function createFolder() {
    const folderName = document.getElementById('folderNameInput').value.trim();

    if (!folderName) {
        showToast('Please enter a folder name', 'warning');
        return;
    }

    try {
        const fileMetadata = {
            name: folderName,
            mimeType: 'application/vnd.google-apps.folder',
            parents: [currentFolderId]
        };

        await gapi.client.drive.files.create({
            resource: fileMetadata,
            fields: 'id'
        });

        hideFolderModal();
        showToast(`Folder "${folderName}" created successfully`, 'success');
        loadFiles();
    } catch (error) {
        console.error('Error creating folder:', error);
        showToast('Failed to create folder', 'error');
    }
}

// Handle file upload
async function handleFileUpload(event) {
    const files = event.target.files;

    if (files.length === 0) return;

    for (let file of files) {
        await uploadFile(file);
    }

    // Clear the input
    event.target.value = '';
}

// Upload a file to Google Drive
async function uploadFile(file) {
    try {
        const metadata = {
            name: file.name,
            parents: [currentFolderId]
        };

        const form = new FormData();
        form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
        form.append('file', file);

        const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`
            },
            body: form
        });

        if (response.ok) {
            showToast(`"${file.name}" uploaded successfully`, 'success');
            loadFiles();
        } else {
            throw new Error('Upload failed');
        }
    } catch (error) {
        console.error('Error uploading file:', error);
        showToast(`Failed to upload "${file.name}"`, 'error');
    }
}

// Download a file from Google Drive
async function downloadFile(fileId, fileName) {
    try {
        const response = await gapi.client.drive.files.get({
            fileId: fileId,
            alt: 'media'
        });

        // Create a blob from the response
        const blob = new Blob([response.body], { type: response.headers['Content-Type'] });
        const url = window.URL.createObjectURL(blob);

        // Create a temporary link and click it to download
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();

        // Cleanup
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        showToast(`"${fileName}" downloaded successfully`, 'success');
    } catch (error) {
        console.error('Error downloading file:', error);
        showToast(`Failed to download "${fileName}"`, 'error');
    }
}

// Share a file (opens Google Drive sharing dialog)
function shareFile(fileId) {
    const url = `https://drive.google.com/file/d/${fileId}/view?usp=sharing`;
    window.open(url, '_blank');
}

// Delete a file
async function deleteFile(fileId, fileName) {
    if (!confirm(`Are you sure you want to delete "${fileName}"?`)) {
        return;
    }

    try {
        await gapi.client.drive.files.delete({
            fileId: fileId
        });

        showToast(`"${fileName}" deleted successfully`, 'success');
        loadFiles();
    } catch (error) {
        console.error('Error deleting file:', error);
        showToast(`Failed to delete "${fileName}"`, 'error');
    }
}

// Handle search
function handleSearch(event) {
    const query = event.target.value.trim();

    // Clear previous timeout
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }

    // Debounce search
    searchTimeout = setTimeout(() => {
        if (query) {
            loadFiles(currentFolderId, query);
        } else {
            loadFiles();
        }
    }, 500);
}

// Format file size
function formatFileSize(bytes) {
    if (!bytes) return '-';

    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';

    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;

    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show toast notification
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s reverse';
        setTimeout(() => {
            container.removeChild(toast);
        }, 300);
    }, 3000);
}

// Initialize the app when the page loads
window.addEventListener('load', initApp);
