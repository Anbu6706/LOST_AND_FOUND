# Project Report Draft - Campus Lost and Found Portal

**University:** Sai University  
**School:** School of Computing and Data Science  
**Programme:** B.Tech Computer Science (Academic Year 2026-2027)  
**Course:** Web Technology and Internet Programming - Individual Project  
**Project Title:** Campus Lost and Found Portal  
**GitHub Repository:** https://github.com/Anbu6706/LOST_AND_FOUND  
**Deployed Application:** https://lost-and-found-umos.onrender.com

> Note: Copy each section below into your prescribed Sai University project-report document format. Screenshots and Postman evidence files are available in the `evidence/` folder of the repository.

---

## 1. Problem Statement & Project Objectives

Students frequently lose personal belongings such as ID cards, calculators, laptop chargers, textbooks, keys, and water bottles across campus buildings, while other students find these items without knowing how to contact the owners. Traditional notice boards or informal chat groups are disorganized and lack status tracking.

### Objectives
1. Design and build a responsive, database-driven **Campus Lost and Found Portal** using HTML5, CSS3, Vanilla ES6+ JavaScript, Node.js, Express.js, and MongoDB Atlas.
2. Allow students to register, log in securely using password hashing (`bcryptjs`) and JWT authentication, and report lost or found items with optional image uploads.
3. Provide search, category filtering, campus-location filtering (AB1/AB2 rooms, Whole AB1/AB2, Ground, Temple), status filtering, and **date sorting** (custom feature).
4. Implement a **Claim Management** workflow so students can submit proof-based recovery requests and item reporters or admins can approve or reject them.
5. Provide a **User Dashboard** for managing personal reports/claims and an **Admin Dashboard** with summary statistics and moderation tools.
6. Test all REST API endpoints with **Postman** and deploy the application on **Render**.

---

## 2. System Design & Architecture

The application follows a **3-tier client-server architecture** where a single Express.js server serves both the static frontend files (`frontend/`) and the RESTful JSON API (`/api/*`):

1. **Presentation Layer (`frontend/`)**
   - Semantic HTML5 pages: `index.html`, `browse.html`, `report-lost.html`, `report-found.html`, `item-details.html`, `login.html`, `register.html`, `dashboard.html`, `admin.html`.
   - Responsive CSS3 stylesheet (`frontend/css/style.css`) designed with a clean white/light theme and navy blue primary palette (`#1e3a5f`).
   - ES6+ JavaScript modules (`frontend/js/*.js`) using the Fetch API (`async/await`) and DOM manipulation.

2. **Application Layer (`backend/`)**
   - `server.js`: Configures CORS, JSON/URL-encoded body parsing, static serving for `frontend/` and `/uploads`, and mounts API route modules.
   - `routes/` & `controllers/`: Clean separation of URL routing from controller business logic (`auth`, `items`, `claims`, `admin`).
   - `middleware/`: `protect`, `optionalAuth`, and `requireAdmin` in `authMiddleware.js`, plus `notFound` and `errorHandler` in `errorMiddleware.js`.
   - `config/`: MongoDB Atlas connection (`db.js`) and Multer disk upload configuration (`upload.js`).

3. **Data Layer (MongoDB Atlas + Mongoose)**
   - Persistent cloud storage via MongoDB Atlas with three Mongoose schemas: `User`, `Item`, and `Claim`.

---

## 3. Database Design

### 3.1 User Schema (`backend/models/User.js`)
- `name`: String (required, 2-60 chars)
- `email`: String (required, unique, lowercase)
- `password`: String (required, min 6 chars, hashed with `bcryptjs` in `pre('save')` hook)
- `role`: Enum `['student', 'admin']` (default `'student'`)
- `createdAt`: Date

### 3.2 Item Schema (`backend/models/Item.js`)
- `itemName`: String (required, max 100 chars)
- `category`: Enum `['Electronics', 'ID Card & Wallet', 'Books & Stationery', 'Keys', 'Bags & Accessories', 'Other']`
- `description`: String (required, max 600 chars)
- `type`: Enum `['Lost', 'Found']`
- `location`: String (campus building, required)
- `date`: Date (required)
- `image`: String (defaults to `'/images/placeholder-item.svg'`)
- `contactInfo`: String (required)
- `status`: Enum `['Lost', 'Found', 'Recovered']`
- `reportedBy`: ObjectId reference to `User`
- `createdAt`: Date

### 3.3 Claim Schema (`backend/models/Claim.js`)
- `item`: ObjectId reference to `Item`
- `claimant`: ObjectId reference to `User`
- `message`: String (required, max 400 chars)
- `proofDetails`: String (required, max 250 chars)
- `status`: Enum `['Pending', 'Approved', 'Rejected']` (default `'Pending'`)
- `createdAt`: Date

---

## 4. Implementation Highlights

- **Security & Validation**: Passwords are never stored in plain text (`bcryptjs` with salt rounds = 10). Protected API routes validate JWT tokens from `Authorization: Bearer <token>`. Ownership checks ensure only the item's creator or an admin can edit, delete, or change an item's status (`403 Forbidden` otherwise). Input validation returns `400 Bad Request` for missing or invalid fields.
- **Image Upload with Fallback**: `multer` handles JPG/PNG/WEBP uploads up to 3 MB into `/uploads`. If no image is uploaded, items automatically display `/images/placeholder-item.svg`.
- **Custom Features**:
  1. **Date Sorting & Campus-Location Filter**: Users can sort items (`Newest First` / `Oldest First`) and filter by specific campus locations: AB1 (`Whole AB1`, `AB1 Back Area (Chairs)`, `AB1-101` to `AB1-104`, `AB1-201`, `AB1-CS Lab`, `AB1-Library`, `AB1 Moot Court Room`), AB2 (`Whole AB2`, `AB2-201` to `AB2-210`, `AB2 Drone Lab`, `AB2 Other Area`), plus `Ground`, `Temple`, and `Other`. The shared list is defined in `frontend/js/locations.js`.
  2. **Possible-Match Alert**: When a student submits a Lost or Found report, the backend checks for active opposite-type items in the same category and highlights potential matches.
  3. **Admin Statistics & Category Breakdown**: `GET /api/admin/stats` uses MongoDB aggregation to count items per category and track recovery/claim metrics.

---

## 5. Screenshots

All screenshots below were captured from the **deployed application** and are saved in `evidence/`:

| # | File | Description |
| :--- | :--- | :--- |
| 1 | `evidence/01-home.png` | Home Page — Recently reported lost & found items |
| 2 | `evidence/02-browse.png` | Browse Page — Search, campus location filter (AB1/AB2 groups), and date sort |
| 3 | `evidence/03-report-lost.png` | Report Lost Item form with grouped location dropdown |
| 4 | `evidence/04-item-details.png` | Item Details page with claim submission form |
| 5 | `evidence/05-dashboard.png` | User Dashboard — My Items, edit modal, and claims |
| 6 | `evidence/06-admin.png` | Admin Dashboard — statistics and moderation tables |

---

## 6. Testing & Results

### 6.1 Automated Backend & Route Verification
All 9 automated verification checks passed on the Express server, middleware, Mongoose schemas, and controller logic:
- Static HTML, CSS, JS, and SVG asset serving (`200 OK`)
- Health endpoint `GET /api/health` (`200 OK`)
- Unknown API route handling (`404 Not Found`)
- Unauthenticated access rejection on protected endpoints (`401 Unauthorized`)
- Database configuration validation for missing/placeholder `MONGO_URI`
- Mongoose schema validation for `User`, `Item`, and `Claim`
- Registration password mismatch (`400`) and JWT issuance (`201`)
- Ownership and admin role checks (`403 Forbidden`)
- Claim approval workflow updating linked item status to `Recovered`

### 6.2 Postman API Test Cases (`postman/Campus_Lost_and_Found.postman_collection.json`)
| # | Test Case | Method & Endpoint | Expected Status |
| :--- | :--- | :--- | :--- |
| 1 | Health Check | `GET /api/health` | `200 OK` |
| 2 | Register Student (Valid) | `POST /api/auth/register` | `201 Created` |
| 3 | Register Invalid Input (Password Mismatch) | `POST /api/auth/register` | `400 Bad Request` |
| 4 | Login Student | `POST /api/auth/login` | `200 OK` |
| 5 | Unauthorized Create Item (No Token) | `POST /api/items` | `401 Unauthorized` |
| 6 | Create Lost Item | `POST /api/items` | `201 Created` |
| 7 | Create Found Item | `POST /api/items` | `201 Created` |
| 8 | Search, Filter & Sort Items | `GET /api/items?sort=newest` | `200 OK` |
| 9 | Get Single Item by ID | `GET /api/items/:id` | `200 OK` |
| 10 | Get Logged-In User's Items | `GET /api/items/user/my-items` | `200 OK` |
| 11 | Update Item Details | `PUT /api/items/:id` | `200 OK` |
| 12 | Update Item Status (`Recovered`) | `PATCH /api/items/:id/status` | `200 OK` |
| 13 | Submit Claim on Item | `POST /api/claims` | `201 Created` |
| 14 | Delete Item | `DELETE /api/items/:id` | `200 OK` |

### 6.3 Postman / Newman Execution Evidence (Live Deployment)

The collection was executed against the **live Render deployment** using Newman (the command-line Postman runner):

```bash
newman run postman/Campus_Lost_and_Found.postman_collection.json \
  --env-var "baseUrl=https://lost-and-found-umos.onrender.com"
```

**Result: 14/14 requests executed, 27/27 assertions passed, 0 failures.**

Evidence files:
- `evidence/postman-report.html` — visual Newman HTML report (request/response details per test)
- `evidence/postman-results.json` — full machine-readable run results
- `evidence/07-postman-report.png` — screenshot of the HTML report (optional attachment)

| Metric | Result |
| :--- | :--- |
| Iterations | 1 / 1 |
| Requests | 14 / 14 |
| Test scripts | 14 / 14 |
| Assertions | 27 passed, 0 failed |
| Average response time | 814 ms |

---

## 7. Deployment

1. **Database**: Hosted on **MongoDB Atlas** (M0 cluster) with `MONGO_URI` stored in environment variables.
2. **Version Control**: Source code tracked in Git and pushed to GitHub (`.env` excluded via `.gitignore`).
3. **Cloud Hosting**: Deployed on **Render** using `render.yaml` (`buildCommand: npm install`, `startCommand: npm start`, `healthCheckPath: /api/health`), with production environment variables `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, and `JWT_EXPIRES_IN`.

- **Live application:** https://lost-and-found-umos.onrender.com (verified `/api/health` returns `200 OK` in production mode)
- Deployment evidence: the six UI screenshots in `evidence/01-home.png` … `evidence/06-admin.png` were captured from this live URL.

---

## 8. Conclusion

The Campus Lost and Found Portal fulfills all functional and technical objectives by delivering a working full-stack application with persistent cloud storage, secure authentication, claim recovery workflows, search/filtering/sorting, and administrative moderation. Future improvements could include email notifications via Nodemailer and cloud object storage (Cloudinary) for persistent image hosting across server restarts.

---

## 9. References

1. Express.js Documentation: https://expressjs.com/
2. Mongoose ODM Documentation: https://mongoosejs.com/docs/
3. MongoDB Atlas Documentation: https://www.mongodb.com/docs/atlas/
4. MDN Web Docs (Fetch API, HTML5, CSS3, ES6 Modules): https://developer.mozilla.org/
5. JSON Web Tokens (`jsonwebtoken`) & `bcryptjs` npm documentation.

---

## 10. AI-Use Disclosure

AI coding assistance was used as a development mentor for structuring the MVC backend, reviewing validation/security checks, drafting documentation, and organizing Postman test cases. All code, API routes, schemas, and frontend interactions were reviewed, tested, and verified for understanding ahead of individual demonstration and viva.
