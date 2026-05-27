import Employee from '../models/employee.model.js';

import Attendance from '../models/attendance.model.js';

import Leave from '../models/leave.model.js';

import Payroll from '../models/payroll.model.js';

import {asyncHandler} from '../utils/asyncHandler.js';

import {ApiResponse} from '../utils/ApiResponse.js';

export const getDashboardStats = asyncHandler(async (_, res) => {
  const totalEmployees = await Employee.countDocuments();

  const activeEmployees = await Employee.countDocuments({
    status: 'active',
  });

  const inactiveEmployees = await Employee.countDocuments({
    status: 'inactive',
  });

  const totalLeaves = await Leave.countDocuments();

  const pendingLeaves = await Leave.countDocuments({
    status: 'pending',
  });

  const totalPayrolls = await Payroll.countDocuments();

  const payrolls = await Payroll.find();

  const totalPayrollExpense = payrolls.reduce(
    (acc, payroll) => acc + payroll.netSalary,
    0
  );

  const today = new Date().toISOString().split('T')[0];

  const todayAttendance = await Attendance.countDocuments({
    date: today,
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalEmployees,
        activeEmployees,
        inactiveEmployees,

        totalLeaves,
        pendingLeaves,

        totalPayrolls,
        totalPayrollExpense,

        todayAttendance,
      },

      'Dashboard statistics fetched'
    )
  );
});

export const getEmployeeAnalytics = asyncHandler(async (_, res) => {
  const departmentStats = await Employee.aggregate([
    {
      $group: {
        _id: '$department',

        totalEmployees: {
          $sum: 1,
        },
      },
    },
  ]);

  const monthlyEmployees = await Employee.aggregate([
    {
      $group: {
        _id: {
          month: {
            $month: '$createdAt',
          },
        },

        totalEmployees: {
          $sum: 1,
        },
      },
    },

    {
      $sort: {
        '_id.month': 1,
      },
    },
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        departmentStats,
        monthlyEmployees,
      },

      'Employee analytics fetched'
    )
  );
});

export const getAttendanceAnalytics = asyncHandler(async (_, res) => {
  const attendanceStats = await Attendance.aggregate([
    {
      $group: {
        _id: '$status',

        total: {
          $sum: 1,
        },
      },
    },
  ]);

  const monthlyAttendance = await Attendance.aggregate([
    {
      $group: {
        _id: {
          month: {
            $month: '$createdAt',
          },
        },

        totalAttendance: {
          $sum: 1,
        },
      },
    },

    {
      $sort: {
        '_id.month': 1,
      },
    },
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        attendanceStats,
        monthlyAttendance,
      },

      'Attendance analytics fetched'
    )
  );
});

export const getLeaveAnalytics = asyncHandler(async (_, res) => {
  const leaveStats = await Leave.aggregate([
    {
      $group: {
        _id: '$status',

        total: {
          $sum: 1,
        },
      },
    },
  ]);

  const leaveTypes = await Leave.aggregate([
    {
      $group: {
        _id: '$leaveType',

        total: {
          $sum: 1,
        },
      },
    },
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        leaveStats,
        leaveTypes,
      },

      'Leave analytics fetched'
    )
  );
});

export const getPayrollAnalytics = asyncHandler(async (_, res) => {
  const payrollStats = await Payroll.aggregate([
    {
      $group: {
        _id: '$status',

        totalPayrolls: {
          $sum: 1,
        },

        totalExpense: {
          $sum: '$netSalary',
        },
      },
    },
  ]);

  const monthlyPayrolls = await Payroll.aggregate([
    {
      $group: {
        _id: '$month',

        totalExpense: {
          $sum: '$netSalary',
        },
      },
    },
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        payrollStats,
        monthlyPayrolls,
      },

      'Payroll analytics fetched'
    )
  );
});

export const getMonthlyReport = asyncHandler(async (_, res) => {
  const currentMonth = new Date().getMonth() + 1;

  const currentYear = new Date().getFullYear();

  const employees = await Employee.countDocuments({
    createdAt: {
      $gte: new Date(currentYear, currentMonth - 1, 1),

      $lt: new Date(currentYear, currentMonth, 1),
    },
  });

  const payrolls = await Payroll.find({
    year: currentYear,
  });

  const monthlyExpense = payrolls.reduce(
    (acc, payroll) => acc + payroll.netSalary,
    0
  );
  
  const leaves = await Leave.countDocuments({
    createdAt: {
      $gte: new Date(currentYear, currentMonth - 1, 1),

      $lt: new Date(currentYear, currentMonth, 1),
    },
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        employees,
        monthlyExpense,
        leaves,
      },

      'Monthly report fetched'
    )
  );
});
