const express = require('express');
const router = express.Router();
const TrafficIncident = require('../models/TrafficIncident');

// GET all traffic incidents
router.get('/', async (req, res) => {
  try {
    const {
      status,
      severity,
      incidentType,
      city,
      isActive,
      limit = 50,
      page = 1
    } = req.query;

    const query = {};

    // Build query based on filters
    if (status) {
      query.status = status;
    }

    if (severity) {
      query.severity = severity;
    }

    if (incidentType) {
      query.incidentType = incidentType;
    }

    if (city) {
      query['location.city'] = new RegExp(city, 'i');
    }

    if (isActive === 'true') {
      query.status = { $in: ['ACTIVE', 'IN_PROGRESS'] };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const incidents = await TrafficIncident.find(query)
      .sort({ reportedAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await TrafficIncident.countDocuments(query);

    res.json({
      success: true,
      count: incidents.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: incidents
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch traffic incidents',
      message: error.message
    });
  }
});

// GET a single traffic incident by ID
router.get('/:id', async (req, res) => {
  try {
    const incident = await TrafficIncident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        error: 'Traffic incident not found'
      });
    }

    res.json({
      success: true,
      data: incident
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid incident ID'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to fetch traffic incident',
      message: error.message
    });
  }
});

// POST create a new traffic incident
router.post('/', async (req, res) => {
  try {
    const incident = new TrafficIncident(req.body);
    const savedIncident = await incident.save();

    res.status(201).json({
      success: true,
      message: 'Traffic incident created successfully',
      data: savedIncident
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        messages: errors
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to create traffic incident',
      message: error.message
    });
  }
});

// PUT update a traffic incident (full update)
router.put('/:id', async (req, res) => {
  try {
    const incident = await TrafficIncident.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!incident) {
      return res.status(404).json({
        success: false,
        error: 'Traffic incident not found'
      });
    }

    res.json({
      success: true,
      message: 'Traffic incident updated successfully',
      data: incident
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid incident ID'
      });
    }

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        messages: errors
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update traffic incident',
      message: error.message
    });
  }
});

// PATCH update a traffic incident (partial update)
router.patch('/:id', async (req, res) => {
  try {
    const incident = await TrafficIncident.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      {
        new: true,
        runValidators: true
      }
    );

    if (!incident) {
      return res.status(404).json({
        success: false,
        error: 'Traffic incident not found'
      });
    }

    res.json({
      success: true,
      message: 'Traffic incident updated successfully',
      data: incident
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid incident ID'
      });
    }

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        messages: errors
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update traffic incident',
      message: error.message
    });
  }
});

// DELETE a traffic incident
router.delete('/:id', async (req, res) => {
  try {
    const incident = await TrafficIncident.findByIdAndDelete(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        error: 'Traffic incident not found'
      });
    }

    res.json({
      success: true,
      message: 'Traffic incident deleted successfully',
      data: incident
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid incident ID'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to delete traffic incident',
      message: error.message
    });
  }
});

// GET active incidents
router.get('/active/all', async (req, res) => {
  try {
    const incidents = await TrafficIncident.findActive().sort({ severity: -1, reportedAt: -1 });

    res.json({
      success: true,
      count: incidents.length,
      data: incidents
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch active incidents',
      message: error.message
    });
  }
});

// PATCH resolve an incident
router.patch('/:id/resolve', async (req, res) => {
  try {
    const incident = await TrafficIncident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        error: 'Traffic incident not found'
      });
    }

    await incident.resolve();

    res.json({
      success: true,
      message: 'Traffic incident resolved successfully',
      data: incident
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid incident ID'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to resolve traffic incident',
      message: error.message
    });
  }
});

module.exports = router;

