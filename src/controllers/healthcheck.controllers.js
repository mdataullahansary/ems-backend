import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/** 
const healthCheck = async (req, res, next) => {
  try {
    const user = await getUserFromDB();
    res.status(200).json(new ApiResponse(200, { massage: "Server is running" }));
  } catch (error) {
    next(err)
  }
};
*/

const healthCheck = asyncHandler( async (req , res) => {
  res.status(200).json(
    new ApiResponse ( 200, {massage : "Server is runing..."})
  )
} )
export { healthCheck };