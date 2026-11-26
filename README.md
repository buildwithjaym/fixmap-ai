# FixMap

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=F2C230&height=220&section=header&text=FixMap&fontSize=85&fontColor=171717&animation=fadeIn&fontAlignY=35&desc=See%20it.%20Report%20it.%20Fix%20it.&descAlignY=57&descSize=20" width="100%" alt="FixMap animated header" />

### Community Infrastructure Reporting, Mapping and Resolution Tracking System

<p>
  <a href="#about-the-project">About</a> •
  <a href="#system-features">Features</a> •
  <a href="#system-workflow">Workflow</a> •
  <a href="#technology-stack">Technology</a> •
  <a href="#database-architecture">Database</a> •
  <a href="#installation-and-setup">Installation</a>
</p>

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=18&pause=1200&color=D6A817&center=true&vCenter=true&width=650&lines=Making+community+problems+visible.;Report+infrastructure+concerns.;Use+AI-assisted+image+analysis.;Monitor+reports+on+an+interactive+map.;Track+progress+toward+resolution." alt="Animated FixMap introduction" />

<br/>

![Development Status](https://img.shields.io/badge/Development-Active-F2C230?style=flat-square&labelColor=171717)
![Framework](https://img.shields.io/badge/Framework-Next.js_16-171717?style=flat-square&logo=nextdotjs)
![Language](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript)
![Database](https://img.shields.io/badge/Database-Supabase-3FCF8E?style=flat-square&logo=supabase)
![AI](https://img.shields.io/badge/AI-Google_Gemini-8E75B2?style=flat-square)

<br/>

**A better community starts with a reported problem.**

</div>

---

## About the Project

**FixMap** is a web-based community infrastructure reporting, mapping, and resolution tracking system designed to help residents report infrastructure problems and monitor their progress toward resolution.

The system aims to improve communication between residents and the people responsible for maintaining public infrastructure.

Residents can report concerns such as:

- Road damage and potholes
- Broken streetlights
- Damaged sidewalks
- Drainage problems
- Flooding and water-related concerns
- Damaged public facilities
- Other community infrastructure issues

FixMap integrates image analysis powered by Google's Gemini API to help identify possible infrastructure problems, suggest appropriate categories, and assess their severity.

Submitted reports can be displayed on an interactive community map, allowing users and administrators to understand where infrastructure concerns are occurring.

### Project Objectives

1. Provide residents with an accessible platform for reporting infrastructure concerns.
2. Allow users to submit descriptions, photographs, and geographical locations.
3. Use AI-assisted image analysis to provide report classification and severity suggestions.
4. Organize submitted reports through a structured status management system.
5. Provide administrators with tools for reviewing and managing community reports.
6. Improve transparency by allowing residents to monitor report progress.

## System Features

FixMap is composed of two main application areas: the Resident Application and the Administrator Dashboard.

### 1. Resident Application

The resident application provides the primary interface for community members.

**Dashboard**

- Display a personalized resident dashboard.
- Show report activity and relevant report information.
- Provide navigation to the main application modules.

**Infrastructure Reporting**

- Submit infrastructure concerns through a dedicated reporting form.
- Enter report titles and descriptions.
- Upload photographic evidence.
- Select or provide a report location.
- Use an interactive location picker.
- Review AI-generated suggestions before submission.
- Apply suggested categories and severity levels.
- Submit reports only after explicitly clicking the submission button.

**AI-Assisted Analysis**

- Analyze uploaded infrastructure photographs.
- Suggest possible infrastructure categories.
- Suggest severity levels.
- Generate confidence scores.
- Provide analysis and recommendations.
- Save AI-generated results in the reports database.
- Allow residents to review and apply suggestions before submitting their reports.

**Interactive Community Map**

- Display reports with geographical coordinates.
- Show infrastructure concerns through map markers.
- Select individual markers to inspect report details.
- View relevant report information and locations.

**Activity Tracking**

- Display previously submitted reports.
- Monitor report status changes.
- Review report information and submission dates.
- Follow the progress of infrastructure concerns.

**Resident Profile**

- View and update profile information.
- Manage personal account details.
- Display resident information using the connected Supabase profile.

### 2. Administrator Dashboard

The administrator dashboard provides centralized tools for managing the FixMap platform.

Administrator access is protected through role-based authorization and Supabase Row Level Security.

**Dashboard Overview**

- Display total community reports.
- Show newly submitted reports.
- Monitor reports under review.
- Track verified and ongoing reports.
- Display resolved and rejected reports.
- Visualize the distribution of report statuses.

**Reports Management**

- View community submissions.
- Search and filter reports.
- Filter by category, severity, and status.
- Inspect complete report descriptions.
- View resident information.
- Display uploaded photographs from private Supabase Storage.
- Preview report photographs.
- Review Gemini AI suggestions and analysis.
- Update report statuses through a dedicated modal.
- Record administrative notes.
- Review report status history.

**Resident Management**

- View registered residents.
- Access available resident profile information.
- Review resident report activity.

**Administrator Community Map**

- Display geographically located community reports.
- Select map markers to inspect individual reports.
- View report descriptions and supporting information.
- Monitor infrastructure concerns across the community.

**System Settings**

- Access administrator configuration settings.
- Manage available system preferences.
- Save supported configuration changes.

## System Workflow

FixMap follows a structured reporting and management process.

```text
       RESIDENT IDENTIFIES A PROBLEM
                    |
                    v
       OPENS THE REPORTING MODULE
                    |
                    v
        UPLOADS PHOTOGRAPHIC EVIDENCE
                    |
                    v
          GEMINI AI IMAGE ANALYSIS
                    |
                    v
       RECEIVES AI-GENERATED SUGGESTIONS
                    |
                    v
       REVIEWS AND APPLIES SUGGESTIONS
                    |
                    v
         COMPLETES REPORT DETAILS
                    |
                    v
         CLICKS SUBMIT REPORT
                    |
                    v
        REPORT IS SAVED TO SUPABASE
                    |
                    v
        ADMINISTRATOR REVIEWS REPORT
                    |
                    v
         UPDATES REPORT STATUS
                    |
                    v
        RESIDENT MONITORS PROGRESS
                    |
                    v
             REPORT RESOLVED
```

### Report Status Lifecycle

Every report follows a defined status workflow.

| Status | Description |
|---|---|
| Submitted | The resident has successfully submitted the report. |
| Under Review | The administrator is examining the submission. |
| Verified | The report has been reviewed and confirmed. |
| In Progress | Action is being taken to address the concern. |
| Resolved | The reported infrastructure problem has been addressed. |
| Rejected | The report has not been accepted, with an explanation recorded where required. |

Status changes are recorded in the report status history to maintain an activity record.

---

## AI Integration

### Google Gemini API

FixMap uses Google's Gemini API to assist with infrastructure image analysis.

The AI component is designed to help residents and administrators understand the possible nature and severity of reported infrastructure problems.

### AI Analysis Process

```text
       RESIDENT UPLOADS IMAGE
                  |
                  v
         IMAGE IS PROCESSED
                  |
                  v
          NEXT.JS API ROUTE
                  |
                  v
          GOOGLE GEMINI API
                  |
                  v
         IMAGE INTERPRETATION
                  |
                  v
       STRUCTURED AI RESPONSE
                  |
                  v
        VALIDATION AND REVIEW
                  |
                  v
       SAVE ANALYSIS TO REPORT
                  |
                  v
        DISPLAY SUGGESTIONS
                  |
                  v
        RESIDENT APPLIES RESULTS
```

### AI Data Storage

AI-generated information is stored in the `reports` table.

| Database Column | Purpose |
|---|---|
| `ai_suggested_category` | Category suggested by Gemini |
| `ai_suggested_severity` | Suggested infrastructure severity |
| `ai_confidence` | AI confidence score |
| `ai_analysis` | Complete analysis stored as JSONB |
| `ai_model` | Gemini model used |
| `ai_analyzed_at` | Date and time of analysis |

AI-generated suggestions are not treated as final administrative decisions. Residents can review and apply suggestions, while authorized administrators remain responsible for report verification and resolution decisions.

---

## Database Architecture

FixMap uses Supabase PostgreSQL as its primary database.

The database supports authentication, resident profiles, infrastructure reports, photographic evidence, AI analysis, and report status tracking.

### Main Database Tables

| Table | Purpose |
|---|---|
| `profiles` | Stores resident profile information |
| `reports` | Stores infrastructure reports and AI analysis |
| `report_media` | Stores references to uploaded report photographs |
| `report_status_history` | Records report status changes and administrative notes |

### Reports Table

The `reports` table stores the primary information associated with infrastructure submissions.

Important fields include:

- Report identification
- Reporter identification
- Report title and description
- Issue category
- Severity
- Current status
- Geographical coordinates
- Location description
- AI-generated suggestions
- AI confidence score
- Complete AI analysis
- Submission and update timestamps
- Resolution timestamp

### Report Media

The `report_media` table stores metadata and storage references for uploaded photographs.

Photographs are stored in the private Supabase Storage bucket:

`report-photos`

The application uses signed URLs to retrieve authorized photographs without making the storage bucket publicly accessible.

### Report Status History

The `report_status_history` table maintains the history of report status changes.

It includes:

- Previous status
- New status
- Administrator or user responsible for the change
- Administrative note
- Date and time of the change

Database triggers automatically record status changes and maintain report update timestamps.

### Database Security

FixMap uses:

- UUID primary keys
- Foreign key relationships
- PostgreSQL indexes
- Database triggers
- Row Level Security
- Supabase Storage access policies
- Authentication-based ownership checks
- Role-based administrator authorization

---

## Technology Stack

FixMap uses the following technologies and services.

| Technology | Purpose |
|---|---|
| [Next.js](https://nextjs.org/) | Application framework and routing |
| [React](https://react.dev/) | User interface development |
| [TypeScript](https://www.typescriptlang.org/) | Type-safe development |
| [Tailwind CSS](https://tailwindcss.com/) | Responsive interface styling |
| [Lucide React](https://lucide.dev/) | Interface icons |
| [Sonner](https://sonner.emilkowal.ski/) | Application notifications |
| [Supabase](https://supabase.com/) | Backend services and PostgreSQL database |
| [Supabase Auth](https://supabase.com/docs/guides/auth) | User authentication |
| [Supabase Storage](https://supabase.com/docs/guides/storage) | Photographic evidence storage |
| [Google Gemini](https://ai.google.dev/) | AI-assisted image analysis |
| [Leaflet](https://leafletjs.com/) | Interactive map rendering |
| [OpenStreetMap](https://www.openstreetmap.org/) | Map data and geographic visualization |

---

## Design Philosophy

FixMap follows a clean, professional, and responsive design approach.

The interface emphasizes readability, accessibility, and efficient navigation.

### Color System

| Element | Color | Hexadecimal |
|---|---|---|
| Primary | Safety Yellow | `#F2C230` |
| Secondary | Charcoal Black | `#171717` |
| Background | Warm Off-White | `#F8F8F5` |
| Surface | White | `#FFFFFF` |
| Supporting Text | Muted Gray | `#85857D` |

### Resident Navigation

The resident application uses five primary navigation destinations:

1. Home
2. Map
3. Report
4. Activity
5. Profile

The reporting action receives visual emphasis because it represents the main purpose of the application.

### Responsive Design

The application is designed to support:

- Desktop computers
- Laptops
- Tablets
- Mobile phones

The administrator dashboard includes responsive navigation, adaptable tables, and mobile-friendly report management interfaces.

---

## Project Structure

FixMap follows the Next.js App Router architecture.

```text
fixmap/
|
|-- app/
|   |
|   |-- admin/
|   |   |-- layout.tsx
|   |   |-- page.tsx
|   |   |-- map/
|   |   |-- reports/
|   |   |-- residents/
|   |   |-- settings/
|   |
|   |-- activity/
|   |-- dashboard/
|   |-- login/
|   |-- map/
|   |-- profile/
|   |-- register/
|   |-- report/
|   |
|   |-- api/
|   |   |-- admin/
|   |   |-- reports/
|   |
|   |-- globals.css
|   |-- layout.tsx
|   |-- page.tsx
|
|-- components/
|   |
|   |-- admin/
|   |   |-- map/
|   |   |-- reports/
|   |   |-- residents/
|   |   |-- settings/
|   |
|   |-- auth/
|   |-- dashboard/
|   |-- map/
|   |-- profile/
|   |-- reports/
|   |-- ui/
|
|-- lib/
|   |-- supabase/
|   |-- utils.ts
|
|-- public/
|   |-- fixmap-logo.png
|
|-- proxy.ts
|-- components.json
|-- package.json
|-- package-lock.json
|-- README.md
```

Additional application components and API routes can be added as development progresses.

---

## Installation and Setup

Follow these instructions to run FixMap locally.

### Prerequisites

Make sure the following are installed:

- Node.js LTS
- npm
- Git
- Supabase account
- Google AI Studio account

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/fixmap.git
```

### 2. Navigate to the Project

```bash
cd fixmap
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url

NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key

GEMINI_API_KEY=your_gemini_api_key
```

Use the actual credentials from your Supabase and Google AI Studio projects.

Never expose secret API keys or service-role credentials through public environment variables.

### 5. Configure Supabase

Configure your Supabase project:

1. Create a Supabase project.
2. Configure the PostgreSQL database.
3. Create the required database tables.
4. Configure database triggers and functions.
5. Enable Row Level Security.
6. Configure authentication.
7. Create the private `report-photos` storage bucket.
8. Configure storage access policies.
9. Configure administrator authorization.
10. Verify the required database permissions.

### 6. Start the Development Server

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

### 7. Build for Production

To verify the production build:

```bash
npm run build
```

To run the production server:

```bash
npm start
```

---

## Security and Access Control

Security is an important part of FixMap because the platform handles resident accounts, infrastructure reports, and uploaded photographs.

### Authentication

Supabase Auth manages user registration, login, and session authentication.

### Authorization

FixMap uses role-based administrator authorization.

Administrator access is verified through the database authorization function:

`is_fixmap_admin()`

The administrator dashboard and protected API routes check the authenticated user's authorization before allowing administrative operations.

### Row Level Security

Row Level Security policies control access to application data.

These policies help ensure that:

- Residents can access their permitted profile information.
- Residents can submit their own reports.
- Residents cannot modify reports belonging to other users.
- Administrators can access authorized administrative information.
- Storage objects remain protected by access policies.

### Storage Security

The `report-photos` bucket is private.

The application uses authenticated access and signed URLs to display uploaded photographs.

---

## Development Roadmap

The following roadmap separates implemented application areas from future development and improvements.

### Implemented Application Areas

- [x] Next.js application foundation
- [x] Supabase authentication
- [x] Resident profiles
- [x] Infrastructure reporting interface
- [x] Gemini AI analysis integration
- [x] AI suggestion application workflow
- [x] Report submission and database storage
- [x] Report activity page
- [x] Resident profile page
- [x] Interactive community map
- [x] Administrator authorization
- [x] Administrator dashboard
- [x] Administrator report management
- [x] Administrator resident management
- [x] Administrator community map
- [x] Administrator settings interface
- [x] Report status management
- [x] Report status history integration

### Future Improvements

- [ ] Real-time report notifications
- [ ] Authority assignment and management
- [ ] Advanced geographical report filtering
- [ ] Report analytics and visualization
- [ ] Improved administrative audit logs
- [ ] Comprehensive automated testing
- [ ] Production deployment
- [ ] Performance and security review

The roadmap is subject to change as the application develops. Completed items should be verified through functional testing.

---

## Performance and Code Quality

FixMap aims to maintain a reliable and maintainable application through:

- Reusable React components
- TypeScript type safety
- Responsive interface design
- Server-side data access
- Appropriate loading and error states
- Database indexing
- Secure API routes
- Optimized image handling
- Controlled data fetching
- Consistent validation
- Meaningful error messages

The project prioritizes maintainable code, clear component responsibilities, and minimal unnecessary dependencies.

---

## Contributing

Suggestions, improvements, and contributions are welcome.

To contribute:

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test the implementation.
5. Commit your changes using descriptive commit messages.
6. Submit a pull request.

Keep contributions consistent with the project's architecture, coding standards, and security requirements.

---

## Project Status

**FixMap is currently under active development.**

The application is being developed with the goal of making community infrastructure reporting more accessible, organized, and transparent.

The current development focuses on improving the resident experience, administrator tools, AI-assisted analysis, and report management workflow.

Some features remain planned and require further development and testing before production release.

---

## Our Vision

We believe that improving communities starts with making problems visible.

A damaged road, a broken streetlight, a blocked drainage system, or a damaged public facility should not go unnoticed.

FixMap aims to give residents a way to report these concerns, provide administrators with tools to organize and manage them, and make the progress of community infrastructure improvements easier to follow.

**See it. Report it. Fix it.**

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=F2C230&height=140&section=footer" width="100%" alt="FixMap footer" />

### FixMap

*Making communities better, one report at a time.*

</div>