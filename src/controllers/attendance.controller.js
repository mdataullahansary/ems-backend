import Attendance from "../models/attendance.model.js";

import Employee from "../models/employee.model.js";

import {asyncHandler} from "../utils/asyncHandler.js";

import {ApiError} from "../utils/ApiError.js";

import {ApiResponse} from "../utils/ApiResponse.js";

const getTodayDate = () => {
  return new Date()
    .toISOString()
    .split("T")[0];
};

export const checkIn =
  asyncHandler(async (req, res) => {

    const employee =
      await Employee.findOne({
        user: req.user._id,
      });

    if (!employee) {
      throw new ApiError(
        404,
        "Employee not found"
      );
    }

    const today = getTodayDate();

    const existingAttendance =
      await Attendance.findOne({
        employee: employee._id,
        date: today,
      });

    if (existingAttendance) {
      throw new ApiError(
        400,
        "Already checked in today"
      );
    }

    const currentHour =
      new Date().getHours();

    let attendanceStatus =
      "present";

    if (currentHour >= 10) {
      attendanceStatus = "late";
    }

    const attendance =
      await Attendance.create({
        employee: employee._id,
        date: today,
        checkIn: new Date(),
        status: attendanceStatus,
      });

    return res.status(201).json(
      new ApiResponse(
        201,
        attendance,
        "Checked in successfully"
      )
    );
  });

export const checkOut =
  asyncHandler(async (req, res) => {

    const employee =
      await Employee.findOne({
        user: req.user._id,
      });

    if (!employee) {
      throw new ApiError(
        404,
        "Employee not found"
      );
    }

    const today = getTodayDate();

    const attendance =
      await Attendance.findOne({
        employee: employee._id,
        date: today,
      });

    if (!attendance) {
      throw new ApiError(
        404,
        "Check-in record not found"
      );
    }

    if (attendance.checkOut) {
      throw new ApiError(
        400,
        "Already checked out"
      );
    }

    const checkOutTime =
      new Date();

    const workingMilliseconds =
      checkOutTime -
      attendance.checkIn;

    const workingHours =
      (
        workingMilliseconds /
        (1000 * 60 * 60)
      ).toFixed(2);

    attendance.checkOut =
      checkOutTime;

    attendance.workingHours =
      workingHours;

    await attendance.save();

    return res.status(200).json(
      new ApiResponse(
        200,
        attendance,
        "Checked out successfully"
      )
    );
  });

export const getMyAttendance =
  asyncHandler(async (req, res) => {

    const employee =
      await Employee.findOne({
        user: req.user._id,
      });

    const attendance =
      await Attendance.find({
        employee: employee._id,
      }).sort({
        createdAt: -1,
      });

    return res.status(200).json(
      new ApiResponse(
        200,
        attendance,
        "Attendance fetched successfully"
      )
    );
  });

export const getAllAttendance =
  asyncHandler(async (req, res) => {

    const attendance =
      await Attendance.find()

        .populate({
          path: "employee",

          populate: {
            path: "user",
            select:
              "fullName email",
          },
        })

        .sort({
          createdAt: -1,
        });

    return res.status(200).json(
      new ApiResponse(
        200,
        attendance,
        "All attendance records fetched"
      )
    );
  });

export const getAttendanceAnalytics =
  asyncHandler(async (_, res) => {

    const totalAttendance =
      await Attendance.countDocuments();

    const presentCount =
      await Attendance.countDocuments({
        status: "present",
      });

    const lateCount =
      await Attendance.countDocuments({
        status: "late",
      });

    const absentCount =
      await Attendance.countDocuments({
        status: "absent",
      });

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          totalAttendance,
          presentCount,
          lateCount,
          absentCount,
        },
        "Attendance analytics fetched"
      )
    );
  });