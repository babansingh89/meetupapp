# Meetup

A school management mobile application built with React Native and Expo, providing separate interfaces for students and teachers.

## Features

### Teachers
- **Dashboard** — Overview of activities and statistics
- **Post Creation** — Create and publish posts for students
- **Attendance Management** — Mark and track student attendance
- **In/Out Time** — Configure attendance time windows
- **View Posts** — Browse and manage published posts
- **Notifications** — View and manage notification preferences

### Students
- **Dashboard** — View announcements and activity overview
- **View Posts** — Browse teacher posts with rich content
- **Attendance** — View personal attendance records
- **Notifications** — View and configure notification preferences
- **Profile** — Manage account and change password

### Common
- **Authentication** — Login and session management
- **Confirmation Dialogs** — Reusable confirmation prompts

## Tech Stack

- **Framework**: React Native with Expo Router (file-based routing)
- **Language**: TypeScript / JavaScript
- **Navigation**: React Navigation (Drawer, Stack, Bottom Tabs)
- **Storage**: React Native Async Storage
- **Push Notifications**: Firebase Cloud Messaging
- **UI**: React Native Calendars, Reanimated, SVG, WebView
- **Rich Text**: Pell Rich Editor with HTML rendering
- **Media**: Image picker and document picker

## Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI
- Android Studio (for Android emulation) or Xcode (for iOS emulation)

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npx expo start
   ```

3. **Run on a platform**
   ```bash
   # Android
   npm run android

   # iOS
   npm run ios

   # Web
   npm run web
   ```

## Project Structure

```
app/
├── Common/            # Shared components (header, password change)
├── ConfirmationDialog/  # Reusable confirmation dialog
├── Home/              # Login and home screens
├── Notification/      # Notification settings
├── Student/           # Student-facing screens
├── Teacher/           # Teacher-facing screens
└── Utils/             # Config, session, and context providers
components/            # Reusable UI components
constants/             # App-wide constants
hooks/                 # Custom React hooks
assets/                # Images and static assets
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo development server |
| `npm run android` | Run on Android device/emulator |
| `npm run ios` | Run on iOS device/simulator |
| `npm run web` | Run in web browser |
| `npm run lint` | Run ESLint |
| `npm run reset-project` | Reset to blank project |

## License

Private project.
