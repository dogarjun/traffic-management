# Traffic Management API

A RESTful API built with Node.js and Express for managing traffic incidents. Similar structure to the [node-student-api](https://github.com/codebreaker-0101/node-student-api.git) repository.

## Features

- ✅ Full CRUD operations for traffic incidents
- ✅ Filtering by status, severity, incident type, and city
- ✅ Pagination support
- ✅ Active incidents endpoint
- ✅ Resolve incident functionality
- ✅ MongoDB integration with Mongoose
- ✅ Comprehensive error handling
- ✅ Postman collection included

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **dotenv** - Environment variables

## Installation

1. **Clone or navigate to the project directory**
```bash
cd traffic-management-api
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` file:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/traffic-management
NODE_ENV=development
```

4. **Make sure MongoDB is running**
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas connection string in .env
```

5. **Start the server**
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

The API will be running on `http://localhost:3000`

## API Endpoints

### Base URL
```
http://localhost:3000
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/traffic` | Get all incidents (with filters & pagination) |
| GET | `/api/traffic/:id` | Get incident by ID |
| POST | `/api/traffic` | Create new incident |
| PUT | `/api/traffic/:id` | Update incident (full) |
| PATCH | `/api/traffic/:id` | Update incident (partial) |
| DELETE | `/api/traffic/:id` | Delete incident |
| GET | `/api/traffic/active/all` | Get all active incidents |
| PATCH | `/api/traffic/:id/resolve` | Resolve an incident |

### Query Parameters (GET /api/traffic)

- `status` - Filter by status (ACTIVE, RESOLVED, IN_PROGRESS, CANCELLED)
- `severity` - Filter by severity (LOW, MEDIUM, HIGH, CRITICAL)
- `incidentType` - Filter by type (ACCIDENT, CONSTRUCTION, ROAD_CLOSURE, etc.)
- `city` - Filter by city name
- `isActive` - Get only active incidents (true/false)
- `limit` - Results per page (default: 50)
- `page` - Page number (default: 1)

## Data Model

### Traffic Incident Schema

```javascript
{
  incidentType: String (enum: ACCIDENT, CONSTRUCTION, ROAD_CLOSURE, TRAFFIC_JAM, VEHICLE_BREAKDOWN, WEATHER, EMERGENCY, EVENT, OTHER),
  severity: String (enum: LOW, MEDIUM, HIGH, CRITICAL),
  location: {
    address: String (required),
    city: String,
    state: String,
    country: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    roadName: String,
    mileMarker: Number
  },
  description: String (required),
  affectedLanes: [String] (enum: LEFT, CENTER, RIGHT, ALL),
  estimatedDuration: Number (minutes),
  reportedAt: Date,
  resolvedAt: Date,
  status: String (enum: ACTIVE, RESOLVED, IN_PROGRESS, CANCELLED),
  reportedBy: String,
  source: String (enum: USER, SYSTEM, SENSOR, AUTHORITY, OTHER),
  impact: {
    vehiclesAffected: Number,
    delayMinutes: Number,
    alternateRoutes: [String]
  },
  images: [String],
  isVerified: Boolean,
  priority: Number (1-10),
  createdAt: Date,
  updatedAt: Date
}
```

## Example Requests

### Create a Traffic Incident

```bash
POST /api/traffic
Content-Type: application/json

{
  "incidentType": "ACCIDENT",
  "severity": "HIGH",
  "location": {
    "address": "Highway 101, Mile Marker 42",
    "city": "San Francisco",
    "state": "California",
    "coordinates": {
      "latitude": 37.7749,
      "longitude": -122.4194
    }
  },
  "description": "Multi-vehicle accident blocking two lanes",
  "affectedLanes": ["LEFT", "CENTER"],
  "status": "ACTIVE",
  "priority": 8
}
```

### Get Active Incidents

```bash
GET /api/traffic?status=ACTIVE&severity=HIGH
```

## Postman Collection

Import `traffic-management.postman_collection.json` into Postman to test all endpoints.

### Postman Variables

- `base_url` - API base URL (default: `http://localhost:3000`)
- `incident_id` - Incident ID for testing individual endpoints

## Project Structure

```
traffic-management-api/
├── app.js                 # Main application file
├── package.json           # Dependencies and scripts
├── .env.example          # Environment variables template
├── .gitignore            # Git ignore file
├── models/
│   └── TrafficIncident.js # Mongoose model
├── routes/
│   └── trafficRoutes.js   # API routes
└── traffic-management.postman_collection.json
```

## Development

### Run in Development Mode
```bash
npm run dev
```
Uses `nodemon` for auto-reloading on file changes.

### Run in Production Mode
```bash
npm start
```

## Error Handling

The API returns standardized error responses:

```json
{
  "success": false,
  "error": "Error description",
  "message": "Detailed error message"
}
```

## License

ISC

