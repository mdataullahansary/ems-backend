import Leave from '../models/leave.model.js';

import Employee from '../models/employee.model.js';

import { asyncHandler } from '../utils/asyncHandler.js';

import { ApiError } from '../utils/ApiError.js';

import { ApiResponse } from '../utils/ApiResponse.js';

const calculateLeaveDays = (fromDate, toDate) => {
  const start = new Date(fromDate);

  const end = new Date(toDate);

  const difference = end - start;

  return difference / (1000 * 60 * 60 * 24) + 1;
};

export const applyLeave = asyncHandler(async (req, res) => {
  const { leaveType, fromDate, toDate, reason } = req.body;

  const employee = await Employee.findOne({
    user: req.user._id,
  });

  if (!employee) {
    throw new ApiError(404, 'Employee not found');
  }

  const totalDays = calculateLeaveDays(fromDate, toDate);

  const leave = await Leave.create({
    employee: employee._id,
    leaveType,
    fromDate,
    toDate,
    totalDays,
    reason,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, leave, 'Leave applied successfully'));
});

export const getMyLeaves = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({
    user: req.user._id,
  });

  const leaves = await Leave.find({
    employee: employee._id,
  }).sort({
    createdAt: -1,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, leaves, 'Leave history fetched'));
});

export const getAllLeaves = asyncHandler(async (_, res) => {
  const leaves = await Leave.find()

    .populate({
      path: 'employee',

      populate: {
        path: 'user',
        select: 'fullName email',
      },
    })

    .sort({
      createdAt: -1,
    });

  return res
    .status(200)
    .json(new ApiResponse(200, leaves, 'All leave requests fetched'));
});

export const approveLeave = asyncHandler(async (req, res) => {
  const leave = await Leave.findById(req.params.id);

  if (!leave) {
    throw new ApiError(404, 'Leave request not found');
  }

  leave.status = 'approved';

  leave.adminRemark = req.body.adminRemark || '';

  await leave.save();

  return res
    .status(200)
    .json(new ApiResponse(200, leave, 'Leave approved successfully'));
});

export const rejectLeave = asyncHandler(async (req, res) => {
  const leave = await Leave.findById(req.params.id);

  if (!leave) {
    throw new ApiError(404, 'Leave request not found');
  }

  leave.status = 'rejected';

  leave.adminRemark = req.body.adminRemark || '';

  await leave.save();

  return res
    .status(200)
    .json(new ApiResponse(200, leave, 'Leave rejected successfully'));
});

export const getLeaveAnalytics = asyncHandler(async (_, res) => {
  const totalLeaves = await Leave.countDocuments();

  const approvedLeaves = await Leave.countDocuments({
    status: 'approved',
  });

  const pendingLeaves = await Leave.countDocuments({
    status: 'pending',
  });

  const rejectedLeaves = await Leave.countDocuments({
    status: 'rejected',
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalLeaves,
        approvedLeaves,
        pendingLeaves,
        rejectedLeaves,
      },
      'Leave analytics fetched'
    )
  );
});

export const getLeaveBalance = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({
    user: req.user._id,
  });

  const approvedLeaves = await Leave.find({
    employee: employee._id,
    status: 'approved',
  });

  const usedLeaves = approvedLeaves.reduce(
    (acc, leave) => acc + leave.totalDays,
    0
  );

  const totalAllowedLeaves = 24;

  const remainingLeaves = totalAllowedLeaves - usedLeaves;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalAllowedLeaves,
        usedLeaves,
        remainingLeaves,
      },
      'Leave balance fetched'
    )
  );
});


// FUTURE ENHANCEMENTS
// Half-day leaves
// Holiday calendar
// Auto leave deduction
// Multi-level approvals
// Leave cancellation
// Email notifications
// Paid/unpaid leave logic