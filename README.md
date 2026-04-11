# 🩸 RaktaDaan Nepal — Blood Donation System

Full-stack web app connecting blood donors and seekers in Nepal.  
**Frontend:** React + Vite | **Backend:** Laravel API | **Database:** MySQL

---

## 📁 Project Structure

```
blood-donation-nepal/
│
├── index.html                  # Vite entry HTML
├── package.json
├── vite.config.js
│
├── src/
│   ├── main.jsx                # React entry point
│   ├── App.jsx                 # Root component — state & router
│   ├── index.css               # All global styles
│   ├── translations.js         # EN + Nepali strings
│   │
│   ├── data/
│   │   └── mockData.js         # Seed data (replace with API calls)
│   │
│   ├── components/
│   │   ├── Navbar.jsx          # Sticky nav with lang toggle
│   │   ├── RequestCard.jsx     # Blood request card + received state
│   │   ├── HeroCard.jsx        # Public donor hero card
│   │   ├── NotifPanel.jsx      # Slide-in notification drawer
│   │   ├── Toast.jsx           # Toast notification
│   │   └── WaBanner.jsx        # WhatsApp banner
│   │
│   └── pages/
│       ├── HomePage.jsx        # Landing with hero, stats, CTAs
│       ├── FindDonorsPage.jsx  # Search donors + requests
│       ├── CreateRequestPage.jsx # Post a blood request
│       ├── RegisterPage.jsx    # 2-step registration (photo upload)
│       ├── DonorDashboard.jsx  # Donor profile, eligibility, toggle
│       ├── SeekerDashboard.jsx # Seeker requests + donor list
│       └── HeroesPage.jsx      # Public "Blood Heroes" wall
│
└── database/
    ├── auth.sql                # Users, OTP, Sanctum tokens
    ├── blood_requests.sql      # Requests, fulfilments, ratings
    └── notifications.sql       # Notification log + WhatsApp queue
```

---

## 🚀 Frontend Setup (React + Vite)

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev
# Opens at http://localhost:3001

# 3. Build for production
npm run build
```

---

## 🗄️ Database Setup (MySQL)

Run in order:

```sql
-- In MySQL Workbench or terminal:
source database/auth.sql;
source database/blood_requests.sql;
source database/notifications.sql;
```

Or via terminal:
```bash
mysql -u root -p < database/auth.sql
mysql -u root -p raktadaan < database/blood_requests.sql
mysql -u root -p raktadaan < database/notifications.sql
```

---

## ⚙️ Laravel Backend Setup

```bash
# In your Laravel project root:
composer create-project laravel/laravel raktadaan-api
cd raktadaan-api

# Install Sanctum for API auth
composer require laravel/sanctum
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"

# Configure .env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=raktadaan
DB_USERNAME=root
DB_PASSWORD=yourpassword

# Run migrations (if using Laravel migrations instead of raw SQL)
php artisan migrate

# Serve the API
php artisan serve
# API runs at http://localhost:8000
```

---

## 🔑 Key Laravel API Routes to Create

| Method | Endpoint                        | Description                        |
|--------|---------------------------------|------------------------------------|
| POST   | `/api/auth/register`            | Register donor or seeker           |
| POST   | `/api/auth/login`               | Login, returns Sanctum token       |
| POST   | `/api/auth/logout`              | Revoke token                       |
| POST   | `/api/auth/send-otp`            | Send WhatsApp OTP                  |
| POST   | `/api/auth/verify-otp`          | Verify WhatsApp OTP                |
| GET    | `/api/donors`                   | List donors (filter by blood/dist) |
| PUT    | `/api/donors/availability`      | Toggle availability                |
| GET    | `/api/requests`                 | List blood requests (active)       |
| POST   | `/api/requests`                 | Create new blood request           |
| PUT    | `/api/requests/{id}/received`   | Mark blood as received (seeker)    |
| POST   | `/api/requests/{id}/accept`     | Donor accepts a request            |
| GET    | `/api/heroes`                   | Public list of fulfilled donations |
| GET    | `/api/notifications`            | Auth user's notifications          |

---

## 💬 WhatsApp Notifications

Uses **Meta WhatsApp Business Cloud API** (free tier available).

```env
# Add to Laravel .env
WHATSAPP_TOKEN=your_meta_access_token
WHATSAPP_PHONE_ID=your_phone_number_id
WHATSAPP_VERIFY_TOKEN=your_webhook_verify_token
```

Approved message templates needed:
- `blood_match_alert` — sent to nearby donors when a matching request is posted
- `otp_verification`  — 6-digit OTP for registration
- `life_saved_thanks` — sent to donor after seeker marks blood received

---

## 📍 GPS / Distance Matching (Laravel)

```php
// Haversine formula — find donors within 20 km
$donors = DB::select("
    SELECT *, (
        6371 * acos(
            cos(radians(?)) * cos(radians(latitude)) *
            cos(radians(longitude) - radians(?)) +
            sin(radians(?)) * sin(radians(latitude))
        )
    ) AS distance
    FROM users
    WHERE role = 'donor'
      AND is_available = 1
      AND blood_group = ?
    HAVING distance <= 20
    ORDER BY distance ASC
", [$lat, $lng, $lat, $bloodGroup]);
```

---

## 🔐 Security Notes

- Passwords hashed with **bcrypt** (Laravel default)
- API protected with **Laravel Sanctum** tokens
- Medical reports validated: image only, max 10MB
- OTP expires in **10 minutes**
- Spam protection: seekers limited to **3 active requests** at a time
- Donor eligibility enforced: **90-day rule** checked server-side

---

## 🌐 Language Support

- Toggle between **English** and **नेपाली** in the navbar
- All UI strings are in `src/translations.js`
- Nepali font: **Mukta** loaded from Google Fonts
- Province/District dropdowns translate with the language switch
