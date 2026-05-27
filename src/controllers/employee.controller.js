import Employee from "../models/employee.model.js";

import {User} from "../models/user.model.js";

import {asyncHandler} from "../utils/asyncHandler.js";

import {ApiError} from "../utils/ApiError.js";

import {ApiResponse} from "../utils/ApiResponse.js";

export const createEmployee =
  asyncHandler(async (req, res) => {

    const {
      fullName,
      email,
      password,
      employeeId,
      department,
      designation,
      phone,
      salary,
    } = req.body;

    const existedUser =
      await User.findOne({ email });

    if (existedUser) {
      throw new ApiError(
        409,
        "User already exists"
      );
    }

    const user = await User.create({
      name :fullName,
      email,
      password,
    });

    const employee =
      await Employee.create({
        user: user._id,
        employeeId,
        department,
        designation,
        phone,
        salary,
      });

    return res.status(201).json(
      new ApiResponse(
        201,
        employee,
        "Employee created successfully"
      )
    );
  });

export const getAllEmployees =
  asyncHandler(async (req, res) => {

    const {
      search,
      department,
      status,
    } = req.query;

    let filter = {};

    if (department) {
      filter.department = department;
    }

    if (status) {
      filter.status = status;
    }

    let employees =
      await Employee.find(filter)

        .populate(
          "user",
          "fullName email role"
        )

        .sort({
          createdAt: -1,
        });

    if (search) {
      employees = employees.filter(
        (employee) =>
          employee.user.fullName
            .toLowerCase()
            .includes(
              search.toLowerCase()
            )
      );
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        employees,
        "Employees fetched successfully"
      )
    );
  });

export const getSingleEmployee =
  asyncHandler(async (req, res) => {

    const employee =
      await Employee.findById(
        req.params.id
      ).populate(
        "user",
        "-password -refreshToken"
      );

    if (!employee) {
      throw new ApiError(
        404,
        "Employee not found"
      );
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        employee,
        "Employee fetched successfully"
      )
    );
  });

export const updateEmployee =
  asyncHandler(async (req, res) => {

    const employee =
      await Employee.findById(
        req.params.id
      );

    if (!employee) {
      throw new ApiError(
        404,
        "Employee not found"
      );
    }

    const updatedEmployee =
      await Employee.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
        }
      );

    return res.status(200).json(
      new ApiResponse(
        200,
        updatedEmployee,
        "Employee updated successfully"
      )
    );
  });

export const deleteEmployee =
  asyncHandler(async (req, res) => {

    const employee =
      await Employee.findById(
        req.params.id
      );

    if (!employee) {
      throw new ApiError(
        404,
        "Employee not found"
      );
    }

    await User.findByIdAndDelete(
      employee.user
    );

    await Employee.findByIdAndDelete(
      req.params.id
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        {},
        "Employee deleted successfully"
      )
    );
  });

export const getMyProfile =
  asyncHandler(async (req, res) => {

    const employee =
      await Employee.findOne({
        user: req.user._id,
      }).populate(
        "user",
        "-password -refreshToken"
      );

    return res.status(200).json(
      new ApiResponse(
        200,
        employee,
        "Profile fetched successfully"
      )
    );
  });

export const updateMyProfile =
  asyncHandler(async (req, res) => {

    const employee =
      await Employee.findOne({
        user: req.user._id,
      });

    if (!employee) {
      throw new ApiError(
        404,
        "Profile not found"
      );
    }

    const updatedProfile =
      await Employee.findByIdAndUpdate(
        employee._id,
        req.body,
        {
          new: true,
        }
      );

    return res.status(200).json(
      new ApiResponse(
        200,
        updatedProfile,
        "Profile updated successfully"
      )
    );
  });


  // FUTURE ENHANCEMENTS
// face recognition
// Shift management
// Overtime calculation
// Auto absent marking
// Holiday calendar
// Employee performance analytics
// Employee engagement surveys
// Multi-level employee hierarchy