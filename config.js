/**
 * Configuration loader for Google Drive API
 * Loads credentials from .config/credentials.json or falls back to embedded config
 */

class ConfigLoader {
    constructor() {
        this.config = null;
    }

    /**
     * Load configuration from various sources in order of priority:
     * 1. .config/credentials.json file
     * 2. window.GOOGLE_DRIVE_CONFIG (set by server/environment)
     * 3. Fallback to prompt user for credentials
     */
    async load() {
        // Try loading from .config/credentials.json
        try {
            const response = await fetch('.config/credentials.json');
            if (response.ok) {
                const data = await response.json();
                this.config = {
                    clientId: data.client_id,
                    apiKey: data.api_key,
                    discoveryDocs: data.discovery_docs || ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
                    scopes: data.scopes || 'https://www.googleapis.com/auth/drive'
                };
                console.log('Loaded credentials from .config/credentials.json');
                return this.config;
            }
        } catch (error) {
            console.warn('Could not load .config/credentials.json:', error.message);
        }

        // Try loading from window.GOOGLE_DRIVE_CONFIG (set by server or environment)
        if (window.GOOGLE_DRIVE_CONFIG) {
            this.config = {
                clientId: window.GOOGLE_DRIVE_CONFIG.CLIENT_ID,
                apiKey: window.GOOGLE_DRIVE_CONFIG.API_KEY,
                discoveryDocs: window.GOOGLE_DRIVE_CONFIG.DISCOVERY_DOCS || ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
                scopes: window.GOOGLE_DRIVE_CONFIG.SCOPES || 'https://www.googleapis.com/auth/drive'
            };
            console.log('Loaded credentials from window.GOOGLE_DRIVE_CONFIG');
            return this.config;
        }

        // No configuration found
        throw new Error('No configuration found. Please create .config/credentials.json or set window.GOOGLE_DRIVE_CONFIG');
    }

    getConfig() {
        return this.config;
    }

    getClientId() {
        return this.config?.clientId;
    }

    getApiKey() {
        return this.config?.apiKey;
    }

    getDiscoveryDocs() {
        return this.config?.discoveryDocs;
    }

    getScopes() {
        return this.config?.scopes;
    }
}

// Create global config loader instance
window.configLoader = new ConfigLoader();
