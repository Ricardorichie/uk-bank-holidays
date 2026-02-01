# Welcome to the UK Bank Holidays App 👋

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

# UK Bank Holidays – React Native (Expo)

A React Native application built with Expo (SDK 54) that displays upcoming UK bank holidays and allows users to edit, delete, cache, and add them to their device calendar.

This project was completed as part of a React Native task, focusing on clean architecture, modern Expo routing patterns, and user-friendly interactions.

---

## Features

### Core Requirements

- Fetches official UK bank holidays from:
  https://www.gov.uk/bank-holidays.json
- Merges holidays from:
  - England & Wales
  - Scotland
  - Northern Ireland
- Deduplicates holidays by **date + title**
- Displays the next **5 unique holidays within the next 6 months**
- Tap a holiday to edit:
  - Title
  - Date (validated to remain within the 6-month window)
- Changes persist locally during the app session
- Add holidays to the device’s native calendar

### Additional Features

- Pull-to-refresh
- Offline support with cached data
- Confirmation modal before saving changes
- Swipe gestures to edit or delete holidays
- Subtle animations and transitions
- Region filtering via tabs
- Graceful handling of denied permissions

---

## Tech Stack

- Expo SDK 54
- React Native
- Expo Router (file-based routing)
- react-native-gesture-handler
- expo-calendar
- @react-native-async-storage/async-storage
- @react-native-community/netinfo
- Jest
- @testing-library/react-native

No UI component libraries were used. All styling is implemented using `StyleSheet`.

---

## Author

Built by Richard.
