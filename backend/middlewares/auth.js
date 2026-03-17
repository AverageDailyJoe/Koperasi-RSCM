import jwt from "jsonwebtoken";
import User from "../models/UserModel.js";

const auth = async (req, res, next) => {
  console.log("--- 2. MIDDLEWARE auth DIMULAI ---");
  // Check if the request headers contains the authorization key
  const { authorization } = req.headers;
  if (!authorization) {
    return res.status(401).json({ error: "Authorization token not found" });
  }

  // Grab the token from headers (taking the "Bearer " string away)
  const token = authorization.split(" ")[1];

  try {
    // Decode and extract the user id from token
    const { _id } = jwt.verify(token, process.env.SECRET);
    // Save the user in request
    req.user = await User.findById(_id).select("_id");
    console.log("--- 3. MIDDLEWARE auth SUKSES, LANJUT KE CONTROLLER ---");
    // Go to the next function/middleware
    next();
  } catch (error) {
        console.log('--- MIDDLEWARE auth GAGAL ---', error.name);
    if (error.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ error: "Sesi Telah Berakhir, Harap Masuk Lagi" });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ error: "Invalid token" });
    }
    return res.status(401).json({ error: "Authentication failed" });
  }
};

export default auth;
