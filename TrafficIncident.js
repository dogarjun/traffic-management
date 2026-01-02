const mongoose = require('mongoose');

const trafficIncidentSchema = new mongoose.Schema({
  incidentType: {
    type: String,
    required: true,
    enum: [
      'ACCIDENT',
      'CONSTRUCTION',
      'ROAD_CLOSURE',
      'TRAFFIC_JAM',
      'VEHICLE_BREAKDOWN',
      'WEATHER',
      'EMERGENCY',
      'EVENT',
      'OTHER'
    ],
    default: 'OTHER'
  },
  severity: {
    type: String,
    required: true,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM'
  },
  location: {
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      default: ''
    },
    state: {
      type: String,
      default: ''
    },
    country: {
      type: String,
      default: 'USA'
    },
    coordinates: {
      latitude: {
        type: Number,
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180
      }
    },
    roadName: {
      type: String,
      default: ''
    },
    mileMarker: {
      type: Number
    }
  },
  description: {
    type: String,
    required: true
  },
  affectedLanes: {
    type: [String],
    enum: ['LEFT', 'CENTER', 'RIGHT', 'ALL'],
    default: []
  },
  estimatedDuration: {
    type: Number, // in minutes
    default: 0
  },
  reportedAt: {
    type: Date,
    default: Date.now
  },
  resolvedAt: {
    type: Date
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'RESOLVED', 'IN_PROGRESS', 'CANCELLED'],
    default: 'ACTIVE'
  },
  reportedBy: {
    type: String,
    default: 'System'
  },
  source: {
    type: String,
    enum: ['USER', 'SYSTEM', 'SENSOR', 'AUTHORITY', 'OTHER'],
    default: 'USER'
  },
  impact: {
    vehiclesAffected: {
      type: Number,
      default: 0
    },
    delayMinutes: {
      type: Number,
      default: 0
    },
    alternateRoutes: {
      type: [String],
      default: []
    }
  },
  images: {
    type: [String],
    default: []
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  priority: {
    type: Number,
    min: 1,
    max: 10,
    default: 5
  }
}, {
  timestamps: true,
  collection: 'traffic_incidents'
});

// Indexes for better query performance
trafficIncidentSchema.index({ 'location.coordinates.latitude': 1, 'location.coordinates.longitude': 1 });
trafficIncidentSchema.index({ status: 1, severity: 1 });
trafficIncidentSchema.index({ reportedAt: -1 });
trafficIncidentSchema.index({ incidentType: 1 });

// Methods
trafficIncidentSchema.methods.resolve = function() {
  this.status = 'RESOLVED';
  this.resolvedAt = new Date();
  return this.save();
};

trafficIncidentSchema.methods.isActive = function() {
  return this.status === 'ACTIVE' || this.status === 'IN_PROGRESS';
};

// Static methods
trafficIncidentSchema.statics.findByLocation = function(latitude, longitude, radius = 5) {
  // This is a simplified version. For production, use geospatial queries
  return this.find({
    'location.coordinates.latitude': {
      $gte: latitude - radius / 111,
      $lte: latitude + radius / 111
    },
    'location.coordinates.longitude': {
      $gte: longitude - radius / (111 * Math.cos(latitude * Math.PI / 180)),
      $lte: longitude + radius / (111 * Math.cos(latitude * Math.PI / 180))
    },
    status: { $in: ['ACTIVE', 'IN_PROGRESS'] }
  });
};

trafficIncidentSchema.statics.findActive = function() {
  return this.find({ status: { $in: ['ACTIVE', 'IN_PROGRESS'] } });
};

const TrafficIncident = mongoose.model('TrafficIncident', trafficIncidentSchema);

module.exports = TrafficIncident;

