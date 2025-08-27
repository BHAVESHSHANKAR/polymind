# Expo Google Lens Integration Guide

This guide explains how to integrate Google Lens functionality into your Expo React Native project using the existing `react-native-send-intent` package and Expo's built-in modules.

## Problem Statement

The standard `Linking.openURL('googleapp://lens')` approach often fails silently on Android - it dispatches the intent successfully but doesn't actually open Google Lens. This solution provides multiple fallback methods specifically designed for Expo projects.

## Solution Overview

Instead of creating a custom native module (which requires ejecting from Expo), we use:
1. **react-native-send-intent** - Already installed in your project for reliable app detection and launching
2. **expo-web-browser** - For web fallbacks
3. **Multiple fallback strategies** - To ensure the best possible user experience

## Files Created

### 1. **Expo Lens Service** (`services/ExpoLensService.ts`)
- Uses `react-native-send-intent` for reliable app detection
- Implements multiple fallback methods
- Handles both Android and iOS
- Provides web fallbacks using `expo-web-browser`

### 2. **Updated Main Lens Service** (`services/lensService.ts`)
- Now tries ExpoLensService first
- Falls back to original Linking API methods
- Seamless integration with existing code

### 3. **Test Component** (`components/ExpoLensTest.tsx`)
- Complete test interface for the Expo lens service
- Shows availability information
- Tests all methods

## Key Features

✅ **No Expo Ejection Required** - Uses only managed Expo APIs
✅ **Reliable App Detection** - Uses `react-native-send-intent.isAppInstalled()`
✅ **Multiple Launch Methods** - Tries several approaches to open Google Lens
✅ **Web Fallbacks** - Opens Google Lens web version when apps aren't available
✅ **Cross-Platform** - Works on both Android and iOS
✅ **Seamless Integration** - Works with your existing lens service code

## Usage Examples

### Basic Usage

```typescript
import { ExpoLensService } from './services/ExpoLensService';

// Open Google Lens
const handleOpenLens = async () => {
  const result = await ExpoLensService.openGoogleLens();
  if (result.success) {
    console.log('Lens opened successfully');
  } else {
    console.log('Failed to open Lens:', result.message);
  }
};
```

### Check Availability

```typescript
import { ExpoLensService } from './services/ExpoLensService';

const checkAvailability = async () => {
  const info = await ExpoLensService.getAvailabilityInfo();
  console.log('Google App installed:', info.googleAppInstalled);
  console.log('Lens App installed:', info.lensAppInstalled);
  console.log('Can open Google Lens:', info.canOpenGoogleAppLens);
};
```

### With Image Sharing

```typescript
import { launchImageLibrary } from 'react-native-image-picker';
import { ExpoLensService } from './services/ExpoLensService';

const handleOpenLensWithImage = async () => {
  launchImageLibrary({ mediaType: 'photo' }, async (response) => {
    if (response.assets && response.assets[0]) {
      const imageUri = response.assets[0].uri;
      const result = await ExpoLensService.openGoogleLens(imageUri);
      console.log('Result:', result);
    }
  });
};
```

## Integration Steps

### Step 1: Test the Current Implementation

Your existing lens service now automatically uses the Expo-compatible service. Test it with:

```typescript
import { LensService } from './services/lensService';

// This will automatically try ExpoLensService first
const result = await LensService.openGoogleLens();
```

### Step 2: Add Test Component (Optional)

Add the test component to your app to verify functionality:

```typescript
// In your app component or a test screen
import ExpoLensTest from './components/ExpoLensTest';

export default function TestScreen() {
  return <ExpoLensTest />;
}
```

### Step 3: Verify Dependencies

Ensure these packages are installed (they should already be in your project):

```json
{
  "react-native-send-intent": "^1.3.0",
  "expo-web-browser": "~14.2.0"
}
```

## How It Works

### Method Priority

1. **SendIntent App Opening** - Uses `SendIntentAndroid.openApp()` to directly open Google app or Lens app
2. **Image Sharing** - Uses `SendIntentAndroid.shareText()` to share content (when image provided)
3. **Deep Links** - Falls back to traditional `googleapp://lens` and `googlelens://` URLs
4. **Web Fallback** - Opens Google Lens web version using `expo-web-browser`
5. **Play Store** - Directs user to install Google app

### App Detection

Uses `SendIntentAndroid.isAppInstalled()` which is more reliable than `Linking.canOpenURL()` for checking if apps are actually installed.

## Debugging

### Test Each Method

Use the `ExpoLensTest` component to test each method individually:

1. Check app installation status
2. Test opening Google app
3. Test opening Lens app
4. Test availability detection

### Common Issues and Solutions

1. **Google app installed but Lens not opening:**
   - The service will open the Google app and show a message to navigate to Lens manually
   - This is often the most reliable approach

2. **No apps installed:**
   - Service automatically shows options to install Google app or use web version
   - Web version opens in Expo's in-app browser

3. **Image sharing not working:**
   - Falls back to generic share dialog
   - User can manually select Google app from the share options

### Log Monitoring

The service provides detailed console logs:

```bash
# Look for these log patterns
🔍 Attempting to open Google Lens via Expo methods...
📱 Google app installed: true/false
🚀 Trying to open Google app...
✅ Successfully opened: [method]
❌ [Method] failed: [error]
```

## API Reference

### ExpoLensService Methods

```typescript
// Open Google Lens with optional image
static async openGoogleLens(imageUri?: string): Promise<LensServiceResult>

// Check if Google app is installed
static async isGoogleAppInstalled(): Promise<boolean>

// Check if standalone Lens app is installed
static async isGoogleLensAppInstalled(): Promise<boolean>

// Get detailed availability information
static async getAvailabilityInfo(): Promise<AvailabilityInfo>
```

### LensServiceResult Interface

```typescript
interface LensServiceResult {
  success: boolean;        // Whether the operation succeeded
  message: string;         // Descriptive message
  isInstalled?: boolean;   // Whether Google Lens/app is installed
}
```

## Advantages Over Native Module

1. **No Ejection Required** - Stays within Expo managed workflow
2. **Easier Maintenance** - No native code to maintain
3. **Cross-Platform** - Works on both platforms with same code
4. **Reliable** - Uses proven packages already in your project
5. **Graceful Fallbacks** - Always provides a working solution

## Testing Checklist

- [ ] Google app detection works correctly
- [ ] Can open Google app when installed
- [ ] Can open standalone Lens app when installed
- [ ] Web fallback works when no apps installed
- [ ] Play Store opens for app installation
- [ ] Image sharing works (shows share dialog)
- [ ] Error handling works correctly
- [ ] iOS compatibility (opens web version)

This Expo-compatible solution provides reliable Google Lens integration without requiring ejection from the managed workflow, making it perfect for your current project setup.