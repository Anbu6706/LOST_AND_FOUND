# Campus Lost & Found Portal

A full-stack, database-driven **Campus Lost and Found Portal** built for the **Web Technology and Internet Programming** individual university project (Sai University, B.Tech Computer Science, Academic Year 2026–2027).

**Live deployment:** https://lost-and-found-umos.onrender.com  
**Project report:** [PROJECT_REPORT.md](PROJECT_REPORT.md)  
**Submission evidence (screenshots + Postman results):** [evidence/](evidence/README.md)

---

## Project Description

Students frequently misplace personal belongings across campus buildings (such as ID cards, calculators, chargers, textbooks, keys, and water bottles), while other students find these items without knowing whom to contact. This portal provides a centralized, responsive web platform where students can report lost or found items, search and filter listings, submit ownership claims, and track recovery status through an authenticated dashboard.

---

## Objectives

1. Solve a real campus problem by connecting students who lost belongings with finders.
2. Demonstrate semantic **HTML5**, responsive **CSS3**, and modular **ES6+ Vanilla JavaScript** (`fetch`, `async/await`).
3. Build a structured **Node.js + Express.js** REST API with middleware, validation, and error handling.
4. Persist users, item reports, and recovery claims in **MongoDB Atlas** using **Mongoose**.
5. Secure private endpoints using **bcrypt** password hashing, **JWT authentication**, and role/ownership authorization.
6. Test all API endpoints with **Postman** and deploy the full-stack app to **Render**.

---

## Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+ Modules, Fetch API)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas, Mongoose
- **Authentication & Security**: `bcryptjs`, `jsonwebtoken` (JWT), `dotenv`, `cors`
- **File Uploads**: `multer` (local disk storage in `/uploads` with SVG placeholder fallback)
- **Testing & Deployment**: Postman, Git & GitHub, Render

---

## Features

- **Home Page (`index.html`)**: Welcome overview, quick search bar, Report Lost/Found buttons, recently reported items from MongoDB, and 3-step guide.
- **User Authentication (`register.html`, `login.html`)**: Student registration with validation, bcrypt password hashing, JWT login, and logout.
- **Report Lost & Found Items (`report-lost.html`, `report-found.html`)**: Upload item image (optional, with fallback), select campus building, category, date, description, and contact info. Includes automatic possible-match alerts when opposite-type items exist.
- **Browse, Search, Filter & Sort (`browse.html`)**: Separate Lost and Found item sections, keyword search, category filter, **campus-location filter** (AB1 rooms, AB2 rooms, Whole AB1/AB2, Ground, Temple), status filter (`Lost` / `Found` / `Recovered`), and **date sorting** (`Newest First` / `Oldest First`).
- **Item Details & Claim Management (`item-details.html`)**: View full details and submit ownership/recovery claims with proof details.
- **User Dashboard (`dashboard.html`)**: View personal reports, edit reports in a modal, delete reports, mark items as `Recovered`, approve/reject incoming claims, and track submitted claims.
- **Admin Dashboard (`admin.html`)**: View portal statistics (users, items, recovered count, pending claims), category distribution bars, moderate all listings, and manage claims.

---

## Folder Structure

```text
WEB_TECH_PROJ/
├── .env.example
├── .gitignore
├── package.json
├── render.yaml
├── README.md
├── backend/
│   ├── server.js                  # Express app entry point & static serving
│   ├── seed.js                    # Seeds 12 sample items, 3 users, 2 claims
│   ├── config/
│   │   ├── db.js                  # MongoDB Atlas connection helper
│   │   └── upload.js              # Multer file upload configuration
│   ├── controllers/
│   │   ├── authController.js      # Register, login, profile
│   │   ├── itemController.js      # Item CRUD, search/filter/sort, status
│   │   ├── claimController.js     # Claim creation & approval workflow
│   │   └── adminController.js     # Admin stats & moderation endpoints
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT protect, optionalAuth, requireAdmin
│   │   └── errorMiddleware.js     # 404 & centralized error handling
│   ├── models/
│   │   ├── User.js                # User schema + bcrypt pre-save hook
│   │   ├── Item.js                # Item schema
│   │   └── Claim.js               # Claim schema
│   └── routes/
│       ├── authRoutes.js
│       ├── itemRoutes.js
│       ├── claimRoutes.js
│       └── adminRoutes.js
├── frontend/
│   ├── index.html
│   ├── browse.html
│   ├── report-lost.html
│   ├── report-found.html
│   ├── item-details.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── admin.html
│   ├── css/
│   │   └── style.css
│   ├── images/
│   │   └── placeholder-item.svg
│   └── js/
│       ├── api.js
│       ├── auth.js
│       ├── home.js
│       ├── browse.js
│       ├── report.js
│       ├── itemDetails.js
│       ├── login.js
│       ├── register.js
│       ├── dashboard.js
│       ├── locations.js          # Shared campus location options
│       └── admin.js
├── postman/
│   └── Campus_Lost_and_Found.postman_collection.json
└── uploads/
    └── .gitkeep
```

---

## MongoDB Atlas Setup Instructions

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas) and create a new **M0 Free Cluster**.
2. Go to **Database Access** > **Add New Database User** (Password authentication) and save your username and password.
3. Go to **Network Access** > **Add IP Address** > allow your current IP (or `0.0.0.0/0` for Render deployment).
4. Go to **Database** > **Connect** > **Drivers (Node.js)** and copy the connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/campus_lost_found?retryWrites=true&w=majority
   ```
5. Create a `.env` file in the project root (copied from `.env.example`) and paste your real `MONGO_URI` and a strong `JWT_SECRET`.

---

## Local Installation & Running

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in `MONGO_URI` and `JWT_SECRET`.
3. **Seed sample data (12 items, 3 users, 2 claims)**:
   ```bash
   npm run seed
   ```
   Seeded demo accounts (password: `Password@123`):
   - **Admin**: `admin@saiuniversity.edu.in`
   - **Student 1**: `aarav.sharma@saiuniversity.edu.in`
   - **Student 2**: `priya.nair@saiuniversity.edu.in`
4. **Start the server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5000` in your browser.

---

## API Endpoint Documentation

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new student account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Private | Get currently logged-in user |

### Items (`/api/items`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/items` | Public | List items (`search`, `category`, `location`, `type`, `status`, `sort`, `limit`) |
| `GET` | `/api/items/:id` | Public | Get single item details |
| `GET` | `/api/items/user/my-items` | Private | Get items reported by logged-in user |
| `POST` | `/api/items` | Private | Report lost or found item (`multipart/form-data`) |
| `PUT` | `/api/items/:id` | Private | Update item (owner or admin only) |
| `PATCH` | `/api/items/:id/status` | Private | Update status (`Lost`, `Found`, `Recovered`) |
| `DELETE` | `/api/items/:id` | Private | Delete item and linked claims (owner or admin only) |

### Claims (`/api/claims`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/claims` | Private | Submit claim with proof details |
| `GET` | `/api/claims/my-claims` | Private | View claims submitted by logged-in user |
| `GET` | `/api/claims/incoming` | Private | View claims received on user's reported items |
| `GET` | `/api/claims/item/:itemId` | Optional Auth | View claims for an item (owner/admin sees all) |
| `PATCH` | `/api/claims/:id/status` | Private | Approve or reject claim (auto-marks item `Recovered` on approval) |

### Admin (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Admin | Summary counts and category breakdown |
| `GET` | `/api/admin/items` | Admin | List all items with reporter details |
| `GET` | `/api/admin/claims` | Admin | List all claims |
| `PATCH` | `/api/admin/items/:id/status` | Admin | Update any item's status |
| `DELETE` | `/api/admin/items/:id` | Admin | Delete any item |
| `PATCH` | `/api/admin/claims/:id/status` | Admin | Approve or reject any claim |

---

## Postman API Testing

Import [Campus_Lost_and_Found.postman_collection.json](postman/Campus_Lost_and_Found.postman_collection.json) into Postman. It contains **14 test cases** covering:
- Health check, registration, invalid input (`400`), login, and JWT auto-capture
- Unauthorized access (`401`)
- Creating lost and found items (`201`)
- Searching, filtering, and sorting (`200`)
- Fetching user items, updating details, updating status, submitting claims, and deleting items

---

## GitHub & Render Deployment Instructions

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Complete Campus Lost and Found Portal"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
   *(Verify `.env` is NOT committed; `.gitignore` already excludes it.)*

2. **Deploy on Render**:
   - Sign in at [Render](https://render.com) and click **New +** > **Web Service** (or **Blueprint** using `render.yaml`).
   - Connect your GitHub repository.
   - Set:
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`
   - Add Environment Variables in Render Dashboard:
     - `NODE_ENV` = `production`
     - `MONGO_URI` = *(your MongoDB Atlas connection string)*
     - `JWT_SECRET` = *(a long random secret key)*
     - `JWT_EXPIRES_IN` = `7d`
   - Click **Create Web Service**. Once live, verify `https://<your-app>.onrender.com/api/health` returns `200 OK`.
