# Submission Evidence — Campus Lost and Found Portal

**Deployed application:** https://lost-and-found-umos.onrender.com
**GitHub repository:** https://github.com/Anbu6706/LOST_AND_FOUND

## UI screenshots (captured from the live deployment)

| File | View |
| :--- | :--- |
| `01-home.png` | Home page with recent lost/found items |
| `02-browse.png` | Browse page with search, AB1/AB2 location filter and date sort |
| `03-report-lost.png` | Report Lost form with grouped campus location dropdown |
| `04-item-details.png` | Item details and claim submission |
| `05-dashboard.png` | User dashboard |
| `06-admin.png` | Admin dashboard with statistics |
| `07-postman-report.png` | Newman HTML report summary |
| `diagram-architecture.png` | Three-tier system architecture |
| `diagram-dataflow.png` | Data flow / workflow |
| `diagram-er.png` | Database schema / ER relationships |

**Filled report in the prescribed Sai University chapter format:** `Filled_Project_Report_Sai_University.docx` (project root). Replace the `[ENTER ...]` placeholders on the cover page with your name, roll number, section and faculty name, then export to PDF if required.

## Postman API testing evidence

Collection: `postman/Campus_Lost_and_Found.postman_collection.json` (14 test cases)

Command used against the live deployment:

```bash
newman run postman/Campus_Lost_and_Found.postman_collection.json \
  --env-var "baseUrl=https://lost-and-found-umos.onrender.com" \
  --reporters cli,json,htmlextra \
  --reporter-json-export evidence/postman-results.json \
  --reporter-htmlextra-export evidence/postman-report.html
```

**Result:** 14 requests executed, 14 test scripts, 27 assertions passed, 0 failures.
Average response time: 814 ms.

`postman-report.html` and `postman-results.json` are kept locally (they contain temporary JWT values from the run) and should be attached to the Google Classroom submission if full request/response detail is required.
