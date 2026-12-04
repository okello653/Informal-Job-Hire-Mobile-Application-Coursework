# Informal Job Hire Mobile Application

A React Native and Expo mobile application for connecting informal workers with clients who need short-term or contract work completed.

The app provides separate experiences for workers, clients, and administrators, including job discovery, applications, messaging, job management, user management, and reporting.

## Features

### Authentication
- Account registration for workers and clients
- Login using a phone number, full name, or administrator identifier
- Role-based navigation to worker, client, or admin dashboards

### Worker
- Search and browse available jobs
- View job details and requirements
- Apply for jobs
- Track submitted applications
- View and send messages

### Client
- Post and edit job listings
- Specify category, payment, location, duration, deadline, and required skills
- View and manage posted jobs
- Review applicants
- Accept or reject applications
- Contact applicants through the in-app messaging system

### Administrator
- View platform reports and statistics
- Manage registered users
- Add users
- Manage and remove job listings

## Tech Stack

- Expo 58
- React 19
- React Native 0.88
- React Navigation 7
- React Native DateTimePicker
- Expo Vector Icons
- PHP REST API backend

## Project Structure

```text
.
├── App.js                        # Navigation and application routes
├── LoginScreen.js                # User login
├── CreateAccountScreen.js        # Worker/client registration
├── WorkerDashboard.js            # Worker job search and applications
├── WorkerJobDetailsScreen.js     # Worker-facing job details
├── MyApplicationsScreen.js       # Worker application history
├── ClientDashboard.js            # Client dashboard
├── PostJobScreen.js              # Create and edit jobs
├── MyJobsScreen.js               # Client job management
├── JobDetailsScreen.js           # Client-facing job details
├── ApplicantsScreen.js           # Applicant review and status updates
├── MessagesScreen.js             # Conversation list
├── ChatScreen.js                 # In-app chat
├── AdminDashboard.js             # Administrator dashboard
├── AdminAddUserScreen.js         # Add a platform user
├── AdminManageUsersScreen.js     # Manage users
├── AdminManageJobsScreen.js      # Manage jobs
├── AdminReportScreen.js          # Platform reports
├── assets/                       # App icons and images
├── app.json                      # Expo configuration
└── package.json                  # Dependencies and scripts
```

## Prerequisites

- Node.js and npm
- Expo CLI (can be accessed through `npx expo`)
- Android Studio with an emulator, or the Expo Go app
- XAMPP or another PHP and MySQL server
- A PHP REST API available at `jobs_api`

## Backend Configuration

The screens use a PHP API folder named `jobs_api`. The web build connects to:

```text
http://localhost/jobs_api
```

Native builds currently use this LAN address:

```text
http://10.34.140.50/jobs_api
```

Before running the app on a physical device or another network, update the `BASE_URL` value in each screen to match the computer hosting XAMPP. For example:

```js
const BASE_URL =
  Platform.OS === 'web'
    ? 'http://localhost/jobs_api'
    : 'http://YOUR_COMPUTER_LAN_IP/jobs_api';
```

Place the PHP API in XAMPP's web directory, normally:

```text
C:\xampp\htdocs\jobs_api
```

Ensure Apache and MySQL are running and that the API endpoints used by the app are configured.

## Installation

1. Clone the repository:

```bash
git clone https://github.com/okello653/Informal-Job-Hire-Mobile-Application-Coursework.git
cd Informal-Job-Hire-Mobile-Application-Coursework
```

2. Install dependencies:

```bash
npm install
```

3. Start the Expo development server:

```bash
npm start
```

4. Run the app on a platform:

```bash
# Android
npm run android

# iOS
npm run ios

# Web
npm run web
```

For a physical Android device, connect it to the same network as the computer running XAMPP and update the API LAN address.

## API Endpoints

The application expects PHP endpoints similar to the following:

```text
login.php
register.php
get_jobs.php
get_job.php
post_job.php
update_job.php
delete_job.php
apply_job.php
get_applications.php
get_worker_applications.php
get_worker_applications_details.php
update_application.php
get_conversations.php
get_messages.php
send_message.php
admin_add_user.php
admin_manage_data.php
admin_delete_user.php
```

## Platform Notes

- The app is configured with portrait orientation and a light interface.
- Android, iOS, and web targets are configured in `app.json`.
- A network connection is required for authentication and all server-backed features.
- The API address must be changed when moving between local environments or networks.

## License

The repository includes an MIT license file. Review the license and project distribution requirements before publishing or redistributing the application.
