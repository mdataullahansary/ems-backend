import Payroll from '../models/payroll.model.js';

import Employee from '../models/employee.model.js';

import {asyncHandler} from '../utils/asyncHandler.js';

import {ApiError }from '../utils/ApiError.js';

import {ApiResponse} from '../utils/ApiResponse.js';

const calculateNetSalary = (basicSalary, bonus, deductions) => {
  return basicSalary + bonus - deductions;
};

export const generatePayroll = asyncHandler(async (req, res) => {
  const { employeeId, month, year, bonus, deductions } = req.body;

  const employee = await Employee.findById(employeeId);

  if (!employee) {
    throw new ApiError(404, 'Employee not found');
  }

  const existingPayroll = await Payroll.findOne({
    employee: employeeId,
    month,
    year,
  });

  if (existingPayroll) {
    throw new ApiError(409, 'Payroll already generated');
  }

  const basicSalary = employee.salary;

  const netSalary = calculateNetSalary(
    basicSalary,
    bonus || 0,
    deductions || 0
  );

  const payroll = await Payroll.create({
    employee: employeeId,
    month,
    year,
    basicSalary,
    bonus,
    deductions,
    netSalary,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, payroll, 'Payroll generated successfully'));
});

export const markPayrollAsPaid = asyncHandler(async (req, res) => {
  const payroll = await Payroll.findById(req.params.id);

  if (!payroll) {
    throw new ApiError(404, 'Payroll not found');
  }

  payroll.status = 'paid';

  payroll.paidAt = new Date();

  await payroll.save();

  return res
    .status(200)
    .json(new ApiResponse(200, payroll, 'Payroll marked as paid'));
});

export const getMyPayrolls = asyncHandler(async (req, res) => {
  const user = req.user._id;
  
  const employee = await Employee.findOne({
    user,
  });

  console.log(employee);
  

  const payrolls = await Payroll.find({
    employee: employee._id,
  }).sort({
    createdAt: -1,
  });

  if (payrolls.length === 0) {
    return res
      .status(200)
      .json(new ApiResponse(200, [], 'No payroll history found'));
  }

  return res
    .status(200)
    .json(new ApiResponse(200, payrolls, 'Payroll history fetched'));
});

export const getAllPayrolls = asyncHandler(async (_, res) => {
  const payrolls = await Payroll.find()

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
    .json(new ApiResponse(200, payrolls, 'All payrolls fetched'));
});

export const getSinglePayroll = asyncHandler(async (req, res) => {
  const payroll = await Payroll.findById(req.params.id)

    .populate({
      path: 'employee',

      populate: {
        path: 'user',
        select: 'fullName email',
      },
    });

  if (!payroll) {
    throw new ApiError(404, 'Payroll not found');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, payroll, 'Payroll fetched successfully'));
});

export const getPayrollAnalytics = asyncHandler(async (_, res) => {
  const totalPayrolls = await Payroll.countDocuments();

  const paidPayrolls = await Payroll.countDocuments({
    status: 'paid',
  });

  const pendingPayrolls = await Payroll.countDocuments({
    status: 'pending',
  });

  const payrolls = await Payroll.find();

  const totalExpense = payrolls.reduce(
    (acc, payroll) => acc + payroll.netSalary,
    0
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalPayrolls,
        paidPayrolls,
        pendingPayrolls,
        totalExpense,
      },
      'Payroll analytics fetched'
    )
  );
});

export const deletePayroll = asyncHandler(async (req, res) => {
  const payroll = await Payroll.findById(req.params.id);

  if (!payroll) {
    throw new ApiError(404, 'Payroll not found');
  }

  await Payroll.findByIdAndDelete(req.params.id);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Payroll deleted successfully'));
});

//FUTURE ENHANCEMENTS
// PDF payslip generation
// Tax calculation
// PF/ESI deductions
// Auto monthly payroll cron jobs
// Salary revisions
// Multi-currency payroll
// Bank transfer integration