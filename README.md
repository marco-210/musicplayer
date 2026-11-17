# Apple Music Glass (Liquid Glass Music Player for Spotify)

A music player that brings the Spotify ecosystem (authentication, library, Web Playback SDK streaming) into Apple Music's signature aesthetic: dynamic GPU-accelerated liquid mesh gradient shaders, frosted glass vibrancy, Apple Music typography, and the iconic floating playback pill capsule.

---

## ✨ Features

- **Liquid Glass Dynamic Mesh**: GPU-accelerated canvas mesh shader running at 60fps that extracts colors from the currently playing album artwork and smoothly animates behind the interface.
- **Apple Music macOS Vibrancy**: Native frosted glass sidebar, hidden traffic-light inset titlebar, and smooth glass blur panels.
- **Floating Capsule Playback Bar**: Apple-style floating pill with interactive progress scrubber, volume slider, airplay/device switcher, and play/pause spring animations.
- **Spotify OAuth PKCE Login**: Secure in-app login without exposing client secrets, featuring an automatic loopback server on `http://127.0.0.1:8888/callback`.
- **Spotify Web Playback SDK**: In-app streaming audio (Premium) and Spotify Connect device control.
- **Demo / Offline Mode**: Fully functional mock library with Cantonese, Mandarin, J-Pop, City Pop, and Phonk tracks for immediate offline testing.
- **Live Kinetic Synced Lyrics**: Apple Music-style fullscreen lyrics view with active line scaling, glowing text, and click-to-seek synchronization.

---

## 📦 Download & Install (macOS)

The installers and application bundles are generated in `release/`:

- **Apple Silicon (M1/M2/M3/M4)**:  
  [Apple Music Glass-1.0.0-arm64.dmg](file:///Users/marco/Documents/musicplayer/release/Apple%20Music%20Glass-1.0.0-arm64.dmg)
- **Intel Macs (x64)**:  
  [Apple Music Glass-1.0.0.dmg](file:///Users/marco/Documents/musicplayer/release/Apple%20Music%20Glass-1.0.0.dmg)
- **Direct Application Bundle**:  
  [release/mac-arm64/Apple Music Glass.app](file:///Users/marco/Documents/musicplayer/release/mac-arm64/Apple%20Music%20Glass.app)

---

## 📱 Multi-Platform Targets

### 1. iOS & iPadOS (iPhone & iPad)
Generated native Xcode project in `ios/`:
```bash
# Open in Xcode to run on iPhone / iPad simulator or device
npx cap open ios
```

### 2. Android (Phones & Tablets)
Generated native Android Studio project in `android/`:
```bash
# Open in Android Studio to build APK or run on emulator
npx cap open android
```

### 3. Windows
```bash
npm run pack:win
```

---

## 🚀 Development

```bash
# Run web preview
npm run dev

# Run Electron desktop development with hot reload
npm run electron:dev

# Rebuild macOS DMGs
npm run pack:mac:all
```
