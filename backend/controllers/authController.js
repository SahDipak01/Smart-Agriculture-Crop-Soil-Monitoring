const jwt = require('jsonwebtoken');
const User = require('../models/User');
const FarmerProfile = require('../models/FarmerProfile');
const AgriculturalOfficer = require('../models/AgriculturalOfficer');
const AuditService = require('../services/auditService');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { ROLES, USER_STATUS } = require('../config/constants');

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'smart_agriculture_secure_jwt_secret_key_2026_super_safe',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * Register Farmer
 * Public direct registration
 */
const registerFarmer = async (req, res, next) => {
  try {
    const { name, email, password, phone, state, district, village, pincode, experienceYears, primaryFarmingType, preferredAreaUnit } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return errorResponse(res, 'An account with this email address already exists.', 409);
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: ROLES.FARMER,
      status: USER_STATUS.ACTIVE
    });

    const profile = await FarmerProfile.create({
      user: user._id,
      state: state || 'Default State',
      district: district || 'Default District',
      village: village || '',
      pincode: pincode || '',
      experienceYears: experienceYears || 0,
      primaryFarmingType: primaryFarmingType || 'MIXED',
      preferredAreaUnit: preferredAreaUnit || 'ACRES'
    });

    const token = generateToken(user._id);

    await AuditService.log({
      actorId: user._id,
      action: 'FARMER_REGISTERED',
      targetEntity: 'User',
      targetId: user._id,
      ipAddress: req.ip,
      details: { email: user.email, district }
    });

    return successResponse(
      res,
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status
        },
        profile,
        redirectUrl: '/farmer/dashboard'
      },
      'Farmer account registered successfully',
      201
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Register Agricultural Officer
 * Creates officer account with PENDING_APPROVAL status (requires Admin approval)
 */
const registerOfficer = async (req, res, next) => {
  try {
    const { name, email, password, phone, employeeId, department, designation, specialization, assignedDistrict, qualification } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return errorResponse(res, 'An account with this email address already exists.', 409);
    }

    const existingOfficerId = await AgriculturalOfficer.findOne({ employeeId });
    if (existingOfficerId) {
      return errorResponse(res, 'An officer profile with this Employee ID already exists.', 409);
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: ROLES.AGRICULTURAL_OFFICER,
      status: USER_STATUS.PENDING_APPROVAL
    });

    const officerProfile = await AgriculturalOfficer.create({
      user: user._id,
      employeeId,
      department: department || 'Department of Agriculture & Farmers Welfare',
      designation: designation || 'Agricultural Extension Officer',
      specialization: specialization || 'AGRONOMY',
      assignedDistrict,
      qualification,
      approvalStatus: 'PENDING'
    });

    await AuditService.log({
      actorId: user._id,
      action: 'OFFICER_REGISTRATION_SUBMITTED',
      targetEntity: 'User',
      targetId: user._id,
      ipAddress: req.ip,
      details: { email: user.email, employeeId, district: assignedDistrict }
    });

    return successResponse(
      res,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status
        },
        officerProfile,
        message: 'Your registration has been submitted. Agricultural Officers require Administrator verification before portal access.'
      },
      'Officer registration submitted for administrative review',
      201
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Common Login for all roles
 * Automatic role-based dashboard redirection
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Please provide both email and password.', 400);
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return errorResponse(res, 'Invalid credentials. User does not exist.', 401);
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid credentials. Incorrect password.', 401);
    }

    if (user.status === USER_STATUS.PENDING_APPROVAL) {
      return errorResponse(
        res,
        'Your officer account is currently pending administrator verification. You will receive access once approved.',
        403
      );
    }

    if (user.status === USER_STATUS.SUSPENDED || user.status === USER_STATUS.DEACTIVATED) {
      return errorResponse(
        res,
        `Your account has been ${user.status.toLowerCase()}. Please contact the administrator.`,
        403
      );
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);

    // Determine role redirect URL
    let redirectUrl = '/farmer/dashboard';
    let profileData = null;

    if (user.role === ROLES.ADMIN) {
      redirectUrl = '/admin/dashboard';
    } else if (user.role === ROLES.AGRICULTURAL_OFFICER) {
      redirectUrl = '/officer/dashboard';
      profileData = await AgriculturalOfficer.findOne({ user: user._id });
    } else {
      redirectUrl = '/farmer/dashboard';
      profileData = await FarmerProfile.findOne({ user: user._id });
    }

    await AuditService.log({
      actorId: user._id,
      action: 'USER_LOGIN',
      targetEntity: 'User',
      targetId: user._id,
      ipAddress: req.ip,
      details: { role: user.role }
    });

    return successResponse(
      res,
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          avatar: user.avatar
        },
        profile: profileData,
        redirectUrl
      },
      'Login successful'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Get Current Logged-in User Profile
 */
const getMe = async (req, res, next) => {
  try {
    const user = req.user;
    let profile = null;

    if (user.role === ROLES.FARMER) {
      profile = await FarmerProfile.findOne({ user: user._id });
    } else if (user.role === ROLES.AGRICULTURAL_OFFICER) {
      profile = await AgriculturalOfficer.findOne({ user: user._id }).populate('assignedFarms', 'name farmIdentifier location totalArea');
    }

    return successResponse(res, { user, profile }, 'Profile retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Update Personal Profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, avatar, state, district, village, pincode, experienceYears, primaryFarmingType, preferredAreaUnit } = req.body;

    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (avatar !== undefined) user.avatar = avatar;
    await user.save();

    let profile = null;
    if (user.role === ROLES.FARMER) {
      profile = await FarmerProfile.findOneAndUpdate(
        { user: user._id },
        {
          ...(state && { state }),
          ...(district && { district }),
          ...(village !== undefined && { village }),
          ...(pincode !== undefined && { pincode }),
          ...(experienceYears !== undefined && { experienceYears }),
          ...(primaryFarmingType && { primaryFarmingType }),
          ...(preferredAreaUnit && { preferredAreaUnit })
        },
        { new: true, upsert: true }
      );
    }

    return successResponse(res, { user, profile }, 'Profile updated successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  registerFarmer,
  registerOfficer,
  login,
  getMe,
  updateProfile
};
