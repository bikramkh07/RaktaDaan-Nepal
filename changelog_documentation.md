# RaktaDaan Nepal: System Architecture Changes & Changelog

This document summarizes the major technical migrations, bug fixes, and workflow improvements completed in the RaktaDaan Nepal platform for your project documentation.

## 1. Map Infrastructure Migration (Google Maps API to Leaflet)
**Previous State:** The system relied on a custom `useGoogleMaps` React hook and the Google Maps JavaScript API, which presented challenges with API key restrictions, billing policies, and component mounting issues.
**Upgraded State:**
* **Framework:** Fully migrated to the open-source **Leaflet** library using `react-leaflet` (v4.2.1 to guarantee React 18 compatibility).
* **Benefits:** Entirely removed reliance on Google Cloud Platform billing. Maps now load faster and completely free.
* **Feature Parity:** Replaced Google map markers with custom SVG map icons (Hospitals=Blue, Requests=Red, Donors=Green).
* **Dynamic Viewports:** Implemented Leaflet's `fitBounds` logic so the map automatically calculates the coordinates of all active pins and dynamically resizes the camera to show everything perfectly on screen.

## 2. Backend API Architecture (Laravel 11 Auth & SQLite)
**Previous State:** The system relied on localized static `mockData.js` arrays and raw SQL scripts, making data persistency difficult across sessions.
**Upgraded State:**
* **Framework Initialization:** Scaffolded a complete **Laravel 11** backend API to handle all data transactions.
* **Security & Tokens:** Integrated **Laravel Sanctum** to handle secure token-based authentication separating Donor, Seeker, and Hospital Admin sessions.
* **Schema Standardization:** Transitioned backend tables to use standard relational models with `snake_case` database schemas (`patient_name`, `hours_left`, `last_donation`).
* **Database Seeding:** Wrote comprehensive Seeder scripts (`DatabaseSeeder.php`) that instantly populate the system with realistic data (Hospitals with actual coordinates, live blood stocks, active requests) using a single command: `php artisan migrate:fresh --seed`.

## 3. Form Validation & Authentication Flow Adjustments
**Previous State:** Authentication interfaces displayed redundant elements (e.g., duplicate 'Register as Donor' buttons on homepage), and multi-step forms had cluttered structures.
**Upgraded State:**
* **Seeker Registration Restructure:** Redesigned the Seeker setup into a clean **3-step wizard workflow**: 
     - *Step 1:* Account Details
     - *Step 2:* Location (Province / District / City)
     - *Step 3:* Patient Details (Ward/ICU inputs)
     This vastly improved UX by not overwhelming the user with fields.
* **Component Rendering Rules:** Handled nested API objects so duplicate prompts "Register Now" are automatically hidden if a user already holds an active Sanctum token in their browser storage (`localStorage`).

## 4. Frontend Stability & Crash Resolutions
**Previous State:** The "Find Blood" page suffered from fatal React framework crashes ("Objects are not valid as a React child") when it tried to render complex data fetched from the API.
**Upgraded State:**
* **Safe Traversal:** Refactored entire component structures (`RequestCard.jsx`, `MapView.jsx`, `HeroCard.jsx`) to safely handle asynchronous API data.
* Used modern **Optional Chaining** (`r.seeker?.name`) to prevent crashing if nested relationships were delayed. 
* Bridged the gap between JavaScript's standard `camelCase` structure and Laravel's `snake_case` structure so properties like `hoursLeft` and `patientName` render flawlessly without infinite crash loops.

## 5. System Personalization & Mock Data Restructure
**Previous State:** The platform used generic placeholder names and random seed data for demonstration purposes.
**Upgraded State:** 
* Completely scrubbed old generic arrays and integrated the real developer team identities seamlessly into the app's fabric.
* Updated both the Front-end `mockData.js` offline fallbacks and the backend Laravel `DatabaseSeeder.php` to feature project-specific identities (*Bikram Khadka, Sandeep Amatya, Gaurav Sapkota, Gagan Sapkota, Salin Shrestha, Achut Rai*).
* Systematically mapped real coordinates and blood stock integers to these users so the map actively tracks these real identities.
