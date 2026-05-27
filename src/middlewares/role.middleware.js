import {ApiError} from "../utils/ApiError.js";

const authorizeRoles =
  (...roles) => {

    return (req, _, next) => {
     
      
console.log(req.user.role);

      if (
        !roles.includes(req.user.role)
      ) {
        throw new ApiError(
          403,
          "Access denied"
        );
      }

      next();
    };
  };

export default authorizeRoles;