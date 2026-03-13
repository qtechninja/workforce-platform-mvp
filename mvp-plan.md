# MVP Plan: Workforce Platform MVP

## Description
A demo workforce platform showcasing CMS-driven career pathways, structured intake flows, employer portal, and admin dashboards with analytics — built to demonstrate architecture for multi-audience workforce engagement.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Multi-pathway homepage with role-based navigation — Career Pathways, Employers, Educators, Ambassadors sections with CMS-editable content blocks and responsive layout matching wireframe structure
2. Structured workforce intake flow — Multi-step conditional form capturing career stage, interests, participation history, and permissions with real-time validation and segmentation logic
3. Admin dashboard with workforce analytics — Lead volume, pipeline progression, engagement by region/career stage, placement trends, and CSV export capability with interactive charts
4. Employer portal with role-based access — Employer registration, job posting workflow, candidate pipeline view, and dedicated authenticated employer dashboard surface
5. Reporting engine with filterable metrics — Participation trends, hiring outcomes, repeat engagement tracking, and exportable reports demonstrating analytics-ready data architecture

## Pages
- Homepage (multi-pathway)
- Career Pathways
- Employer Landing
- Educator Landing
- Ambassador Landing
- Intake Flow (multi-step)
- Employer Portal Dashboard
- Employer Job Posting
- Admin Dashboard
- Admin Reporting
- Login / Auth

## API Endpoints
- POST /api/auth/login
- POST /api/auth/register
- GET /api/auth/me
- GET /api/content/:section
- PUT /api/content/:section
- POST /api/intake/submit
- GET /api/intake/submissions
- GET /api/intake/submissions/:id
- GET /api/jobs
- POST /api/jobs
- PUT /api/jobs/:id
- GET /api/jobs/:id/applicants
- GET /api/employers
- POST /api/employers/request-access
- PUT /api/employers/:id/approve
- GET /api/dashboard/stats
- GET /api/dashboard/pipeline
- GET /api/dashboard/engagement-by-region
- GET /api/dashboard/engagement-by-stage
- GET /api/reports/export?format=csv
- GET /api/reports/placements
- GET /api/reports/trends

## Data Models
### User
Fields: id, email, passwordHash, role, name, organization, region, isApproved, createdAt, updatedAt

### IntakeSubmission
Fields: id, firstName, lastName, email, phone, careerStage, interests, educationLevel, region, participationHistory, permissions, segmentTags, status, createdAt

### Job
Fields: id, employerId, title, description, location, region, careerPathway, requirements, salaryRange, status, postedAt, expiresAt, createdAt

### Employer
Fields: id, userId, companyName, industry, contactName, contactEmail, region, accessStatus, engagementScore, createdAt

### Placement
Fields: id, submissionId, jobId, employerId, status, placedAt, outcome, createdAt

### ContentBlock
Fields: id, section, pathway, title, body, mediaUrl, sortOrder, isPublished, updatedBy, createdAt, updatedAt

### EngagementEvent
Fields: id, userId, submissionId, eventType, source, region, metadata, createdAt
