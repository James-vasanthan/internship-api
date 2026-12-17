# Internship API

A simple, beginner-friendly REST API for managing internship listings built with **Node.js**, **Express.js**, and **SQLite**.

On startup, the server automatically creates the SQLite database (`internships.db`), creates the `internships` table, and inserts 6 sample internship records if the table is empty.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm (comes with Node.js)

## Installation

1. Clone or download this repository and open the project folder:

   ```bash
   cd internship-api
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

## Starting the Server

Start the API server with:

```bash
npm start
```

By default, the server runs at `http://localhost:3000`. You can change the port by setting the `PORT` environment variable.

## Data Model

Each internship record contains:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | number | Auto-generated | Unique internship ID |
| `title` | string | Yes | Role title |
| `company` | string | Yes | Company name |
| `location` | string | Yes | Job location or `Remote` |
| `stipend` | number | Yes | Monthly stipend amount (number >= 0) |
| `duration` | string | Yes | Internship duration (e.g., `3 months`) |
| `skills` | string | No | Required skills (comma-separated string or array of strings) |

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/internships` | List internships with pagination (`?page=1&limit=10`) |
| `GET` | `/api/internships/:id` | Get a single internship by ID |
| `POST` | `/api/internships` | Create a new internship |
| `PUT` | `/api/internships/:id` | Update an existing internship |
| `DELETE` | `/api/internships/:id` | Delete an internship |

## Example Requests

### Example GET Request (List with Pagination)

```bash
curl "http://localhost:3000/api/internships?page=1&limit=3"
```

Example response (`200 OK`):

```json
{
  "page": 1,
  "limit": 3,
  "total": 6,
  "totalPages": 2,
  "data": [
    {
      "id": 1,
      "title": "Backend Developer Intern",
      "company": "CloudSpark Labs",
      "location": "Bengaluru",
      "stipend": 18000,
      "duration": "3 months",
      "skills": "Node.js, Express, SQLite, REST APIs"
    }
  ]
}
```

### Example POST Request (Create Internship)

```bash
curl -X POST http://localhost:3000/api/internships \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mobile App Intern",
    "company": "AppForge Studio",
    "location": "Remote",
    "stipend": 16000,
    "duration": "4 months",
    "skills": "React Native, JavaScript, REST APIs"
  }'
```

Example response (`201 Created`):

```json
{
  "id": 7,
  "title": "Mobile App Intern",
  "company": "AppForge Studio",
  "location": "Remote",
  "stipend": 16000,
  "duration": "4 months",
  "skills": "React Native, JavaScript, REST APIs"
}
```
