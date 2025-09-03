# Task Manager Frontend

A React Native app for managing tasks with a Node.js backend.

## Features
- Email/password authentication
- Add, edit, delete, and toggle tasks
- Inline editing (no modals)
- Task status and priority
- Responsive UI for Android/iOS
- API integration with backend

## Setup
1. Clone the repo
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the app:
   ```bash
   npm run android
   # or
   npm run ios
   ```

## API Configuration
- Development: Uses local backend (`10.0.2.2:3000` for Android, `localhost:3000` for iOS)
- Production: Uses Render backend (`https://taskmanager-yj26.onrender.com/api/`)
- See `src/api/config.js` to change URLs

## Usage
- Sign up or log in with email
- Add new tasks
- Edit tasks inline by clicking edit
- Delete or toggle status
- Pull to refresh

## Deployment
- Build a release APK/IPA for production
- Update production API URL in `config.js` if needed

## License
MIT
