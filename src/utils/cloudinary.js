import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import dotenv from "dotenv";
import { asyncHandler } from "./asyncHandler.js";
import { ApiError } from "./ApiError.js";
import { ApiResponse } from "./ApiResponse.js";

dotenv.config()


cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadFile =
  asyncHandler(async (req, res) => {

    if (!req.file) {
      throw new ApiError(
        400,
        "File is required"
      );
    }

    const result =
      await cloudinary.uploader.upload(
        req.file.path,
        {
          resource_type: "auto",
        }
      );

    fs.unlinkSync(req.file.path);

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          url: result.secure_url,
          public_id:
            result.public_id,
        },
        "File uploaded successfully"
      )
    );
  });


  const deleteFromCloudinary =
  async (publicId) => {

    if (!publicId) return;

    await cloudinary.uploader.destroy(
      publicId
    );
  };
export { uploadFile, deleteFromCloudinary };