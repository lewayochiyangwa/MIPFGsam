# API Configuration Guide

This document explains how to use the API configuration file in your project.

## Setup

1. Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

2. Update the values in `.env.local` with your actual API endpoints

## Usage

### In Your Components

Import the config at the top of your file:

```javascript
import API_CONFIG, { getApiUrl, getEndpoint } from '@/config/apiConfig'
```

### Method 1: Using Direct Config Object

```javascript
// Get a full URL
const url = `${API_CONFIG.BASE_URL}${API_CONFIG.DISPENSARIES.ALL}`

// Or use the helper function
import { getApiUrl } from '@/config/apiConfig'
const url = getApiUrl(API_CONFIG.DISPENSARIES.ALL)
```

### Method 2: Using the Helper Function

```javascript
import { getEndpoint } from '@/config/apiConfig'

const endpoint = getEndpoint('DISPENSARIES.ALL')
const url = `${API_CONFIG.BASE_URL}${endpoint}`
```

### Method 3: Direct Access

```javascript
import API_CONFIG from '@/config/apiConfig'

// Access any endpoint directly
const url = `${API_CONFIG.BASE_URL}${API_CONFIG.DISPENSARIES.CREATE}`
```

## Example Usage in Components

### Fetching Dispensaries

```javascript
import API_CONFIG, { getApiUrl } from '@/config/apiConfig'

const response = await fetch(
  getApiUrl(API_CONFIG.DISPENSARIES.ALL),
  {
    headers: {
      'Authorization': `Bearer ${token}`,
    }
  }
)
```

### Creating Dispensary

```javascript
import API_CONFIG, { getApiUrl } from '@/config/apiConfig'

const response = await fetch(
  getApiUrl(API_CONFIG.DISPENSARIES.CREATE),
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: formData
  }
)
```

## Environment Variables

The following environment variables can be set in your `.env.local` file:

- `REACT_APP_API_BASE_URL` - Base URL for your API (default: http://localhost:8080)
- `REACT_APP_AUTH_LOGIN` - Login endpoint path
- `REACT_APP_DISPENSARIES_ALL` - Get all dispensaries endpoint
- `REACT_APP_DISPENSARIES_CREATE` - Create dispensary endpoint
- And more for other services...

## Adding New Endpoints

To add a new endpoint:

1. Update `config/apiConfig.js`:
```javascript
const API_CONFIG = {
  // ... existing config
  NEW_FEATURE: {
    ALL: "/v1/api/new-feature",
    CREATE: "/v1/api/new-feature/create",
  }
}
```

2. Update `.env.example` to document the new endpoints

3. Import and use in your component

## Benefits

✅ Centralized API configuration
✅ Easy to switch between environments (dev, staging, prod)
✅ Consistent URL formatting across the app
✅ Easy to update endpoints without touching component code
✅ Better maintainability and scalability
