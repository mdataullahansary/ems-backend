import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { User } from '../models/user.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import jwt from 'jsonwebtoken';

const generateAccessTokenAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(500, 'Error while generating access and refresh tokens');
  }
};

const registerUser = asyncHandler(async (req, res) => {
  console.log(req.body);

  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      throw new ApiError(400, 'All fields are required');
    }

    const exitingUser = await User.findOne({ email });

    if (exitingUser) {
      throw new ApiError(409, 'User with the same email already exists');
    }


    const user = await User.create({
      name,
      email,
      password,
      role,
    });
    const createdUser = await User.findById(user._id).select(
      '-password -refreshToken'
    );

    if (!createdUser) {
      throw new ApiError(500, 'Something went wrong while creating the user');
    }

    return res
      .status(201)
      .json(new ApiResponse(201, 'User registered successfully', createdUser));
  } catch (error) {
    throw new ApiError(500, error, 'Failed to register User');
  }
});

const login = asyncHandler(async (req, res) => {
  
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required');
    }

    const user = await User.findOne({ email });
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    const isPasswordCorrect = await user.isPasswordCorrect(password);
    if (!isPasswordCorrect) {
      throw new ApiError(401, 'Invalid credentials');
    }

    const { accessToken, refreshToken } =
      await generateAccessTokenAndRefreshToken(user._id);

    const loggedInUser = await User.findById(user._id).select(
      '-password -refreshToken'
    );
    const options = {
      httpOnly: true,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
    };

    
    return res
      .status(200)
      .cookie('refreshToken', refreshToken, options)
      .cookie('accessToken', accessToken, options)
      .json(
        new ApiResponse(200, 'User logged in successfully', {
          user: loggedInUser,
          accessToken,
        })
      );
  } catch (error) {
    throw new ApiError(401, error, 'Invalid Request');
  }
});


const logoutUser =
  asyncHandler(async (req, res) => {

    await User.findByIdAndUpdate(
      req.user._id,

      {
        $unset: {
          refreshToken: 1,
        },
      },

      {
        new: true,
      }
    );

    const options = {
      httpOnly: true,
      secure: false,
    };

    return res
      .status(200)

      .clearCookie(
        "accessToken",
        options
      )

      .clearCookie(
        "refreshToken",
        options
      )

      .json(
        new ApiResponse(
          200,
          {},
          "User logged out"
        )
      );
  });
export { registerUser,login , logoutUser};
