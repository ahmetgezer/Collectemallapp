# 🐛 Sentry Error Tracking Integration

## Overview

This app now includes Sentry error tracking for production monitoring. Sentry helps track crashes, errors, and performance issues in real-time.

## Setup Instructions

### 1. Create a Sentry Account

1. Go to [sentry.io](https://sentry.io)
2. Sign up for a free account (10k events/month free tier)
3. Create a new project
   - Platform: **React Native**
   - Project name: `celapp` (or your preferred name)

### 2. Get Your DSN

1. After creating the project, go to **Settings → Projects → [Your Project] → Client Keys (DSN)**
2. Copy the DSN (looks like: `https://xxxxx@xxxxx.ingest.sentry.io/xxxxx`)

### 3. Configure the App

1. Open `App.js`
2. Find this line near the top:
   ```javascript
   const SENTRY_DSN = 'YOUR_SENTRY_DSN_HERE'; // 🔑 ADD YOUR DSN HERE
   ```
3. Replace `'YOUR_SENTRY_DSN_HERE'` with your actual DSN:
   ```javascript
   const SENTRY_DSN = 'https://xxxxx@xxxxx.ingest.sentry.io/xxxxx';
   ```

### 4. Test the Integration (Development)

1. Open the app in development mode
2. Go to **Settings (☰ Menu → Ayarlar)**
3. Scroll down to **Error Tracking (Sentry)** section
4. Click **"🧪 Test Sentry"** button
5. Check the console for test messages

**Note:** In development mode, Sentry logs to console only. Real tracking happens in production.

### 5. Deploy to Production

Once you deploy your app (via EAS Build or similar), Sentry will automatically:

- Track crashes and unhandled exceptions
- Monitor performance
- Capture user breadcrumbs (navigation flow)
- Alert you of new issues

## Features

### Automatic Error Tracking

- All unhandled exceptions are automatically captured
- React ErrorBoundary catches component errors
- Network errors are logged

### Manual Error Logging

You can manually log errors anywhere in your code:

```javascript
import SentryService from './src/services/sentry';

// Capture an exception
try {
  // risky operation
} catch (error) {
  SentryService.captureException(error, {
    context: 'Additional info',
    userId: 123,
  });
}

// Log a message
SentryService.captureMessage('Something important happened', 'info');

// Add breadcrumb (for debugging flow)
SentryService.addBreadcrumb('User clicked buy button', 'user-action', 'info', {
  itemId: 456,
});
```

### User Context

Track which user encountered an error:

```javascript
// Set user context
SentryService.setUser({
  id: '123',
  email: 'user@example.com',
  username: 'user123',
});

// Clear user context (on logout)
SentryService.clearUser();
```

## Sentry Status Panel

In the Settings screen, you'll see:

- ✅ **Active** - Sentry is tracking errors (production only)
- ⚠️ **Inactive** - Either in development mode or DSN not configured
- **Environment** - Shows `development` or `production`
- **Test Button** - Only visible in development mode

## Privacy & Data

### What Sentry Tracks:

- Error messages and stack traces
- Device information (OS, app version)
- Breadcrumbs (user actions leading to error)
- Performance metrics (optional)

### What Sentry DOESN'T Track:

- Passwords or sensitive form data (filtered out in `beforeSend`)
- Cookies or authentication headers (removed before sending)
- Personal identifiable information (unless you explicitly add it)

## Cost & Limits

**Free Tier:**

- 10,000 events per month
- 1 project
- 1 user
- 30-day data retention

This is usually enough for small to medium apps. If you exceed the limit, older events are dropped, but tracking continues.

## Monitoring Your App

### Sentry Dashboard

1. Login to [sentry.io](https://sentry.io)
2. Select your project
3. View:
   - **Issues**: All errors grouped intelligently
   - **Performance**: Response times, slow transactions
   - **Releases**: Track errors per app version

### Email Alerts

Configure alerts in Sentry:

- Instant notifications for new errors
- Daily/weekly summaries
- Threshold alerts (e.g., >100 errors/hour)

## Best Practices

1. **Release Tracking**: Add your app version to Sentry

   ```javascript
   SentryService.init(SENTRY_DSN, {
     release: 'celapp@1.0.0',
   });
   ```

2. **Ignore Noisy Errors**: Configure ignored errors in Sentry dashboard
   - Network timeouts (user's connection issue)
   - Cancelled requests

3. **Set User Context**: Helps identify which users are affected

4. **Use Breadcrumbs**: Add context before errors occur
   ```javascript
   SentryService.addBreadcrumb('Started data sync', 'sync');
   // ... sync operation ...
   // If error occurs, Sentry will show this breadcrumb
   ```

## Troubleshooting

### Sentry not working in production?

1. Check DSN is correctly set in `App.js`
2. Verify you're running a production build (not dev mode)
3. Check Sentry dashboard for quota limits
4. Look for network issues (Sentry requires internet)

### Too many events?

- Configure sampling in `src/services/sentry.js`:
  ```javascript
  tracesSampleRate: 0.1, // 10% sampling
  ```

### Need help?

- [Sentry React Native Docs](https://docs.sentry.io/platforms/react-native/)
- [Sentry Support](https://sentry.io/support/)

## Removal (Optional)

If you want to remove Sentry completely:

1. Remove `import SentryService` from `App.js`
2. Remove the `SentryService.init()` call
3. Delete `src/services/sentry.js`
4. Remove Sentry status panel from Settings

The app will work fine without Sentry - it just won't track errors.
