import User from "../models/UserModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import "dotenv/config.js";
import ActiveSession from "../models/ActiveSession.js";

/************************************ Creating JWT token ************************************/
const createToken = (_id) => {
  // Creating a new signature
  return jwt.sign({ _id }, process.env.SECRET, { expiresIn: "7h" });
};

/***************************** Single Session Login **************************************/

/************************************ Register User ************************************/
const registerUser = async (req, res) => {
  // Grab data from request body
  const { nama, lokasi, username, password, role } = req.body;

  // Check the fields are not empty
  if (!nama || !lokasi || !username || !password || !role) {
    return res.status(400).json({ error: "Back All fields are required." });
  }

  // Check if username already exist
  const exist = await User.findOne({ username });
  if (exist) {
    return res.status(400).json({ error: "username is already taken" });
  }

  // Hash the password
  const salt = await bcrypt.genSalt(15);
  const hashed = await bcrypt.hash(password, salt);

  try {
    // Register the user
    const user = await User.create({
      nama,
      lokasi,
      username,
      role,
      password: hashed,
    });
    // Create the JsonWebToken
    const token = createToken(user._id);
    // Send the response
    res.status(200).json({ username, token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/************************************ Login User ************************************/
const loginUser = async (req, res) => {
  // Grab data from request body
  const { username, password } = req.body;

  // Check the fields are not empty
  if (!username || !password) {
    return res.status(400).json({ error: "Isi Semua Bidang" });
  }

  // Check if username already exist
  const user = await User.findOne({ username });
  if (!user) {
    return res.status(400).json({ error: "Username atau Kata Sandi Salah." });
  }

  // Check password
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(400).json({ error: "Username atau Kata Sandi Salah." });
  }

  const existingSession = await ActiveSession.findOne({ username });
  if (existingSession && existingSession.statusLogin === true) {
    return res
      .status(403)
      .json({ error: `User ${username} sedang login di device lain` });
  }

  try {
    // Create the JsonWebToken
    const token = createToken(user._id);

    // Get the user's name, lokasi, and role
    const { nama, lokasi, role, noAnggota } = user;

    res.status(200).json({ username, nama, lokasi, role, noAnggota, token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/************************************ Delete User ************************************/
const deleteUser = async (req, res) => {
  const id = req.params.id;

  try {
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ error: "User Tidak Ditemukan" });
    }
    res.status(200).json({ message: "User Dihapus" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/************************************ Update User ************************************/
const changeRoleUser = async (req, res) => {
  const id = req.params.id;
  const { role } = req.body;

  try {
    const user = await User.findByIdAndUpdate(id, { role }, { new: true });
    if (!user) {
      return res.status(404).json({ error: "User Tidak Ditemukan" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const changeName = async (req, res) => {
  const id = req.params.id;
  const { nama } = req.body;

  try {
    const user = await User.findByIdAndUpdate(id, { nama }, { new: true });
    if (!user) {
      return res.status(404).json({ error: "User Tidak Ditemukan" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const searchUser = async (req, res) => {
  const { username } = req.query;
  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ error: "User Tidak Ditemukan" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const showUser = async () => {
  return await User.find(
    {},
    {
      username: 1,
      Password: 1,
      lokasi: 1,
      Role: 1,
    },
  ).lean();
};

const changePassword = async (req, res) => {
  const id = req.params.id;
  const { password } = req.body;

  try {
    const user = await User.findByIdAndUpdate(id, { password }, { new: true });
    if (!user) {
      return res.status(404).json({ error: "User Tidak Ditemukan" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const changeusername = async (req, res) => {
  const id = req.params.id;
  const { username } = req.body;

  try {
    const user = await User.findByIdAndUpdate(id, { username }, { new: true });
    if (!user) {
      return res.status(404).json({ error: "User Tidak Ditemukan" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/************************************ Get User ************************************/
const getUser = async (req, res) => {
  try {
    // Grab all the User from DB
    const samples = await User.find().sort({ createdAt: "desc" });
    res.status(200).json({ samples });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const searchUserByusername = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    if (!user) {
      return res.status(404).json({ error: "User Tidak Ditemukan" });
    }
    return res.json(user); // ✅ kirim data user sebagai response
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama, username, password, lokasi, role } = req.body;
    const currentUser = req.user;

    // Hanya SA atau user sendiri yang bisa update
    if (currentUser.role !== "admin" && currentUser._id.toString() !== id) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to update this user",
      });
    }

    const updateData = { nama, username, lokasi };

    // Hanya SA bisa update role
    if (currentUser.role === "SA" && role) {
      updateData.role = role;
    }

    // Jika update password
    if (password) {
      updateData.password = password;
    }

    const user = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Tidak Ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating user",
      error: error.message,
    });
  }
};

const logoutUser = async (req, res) => {
  const { username } = req.body;

  try {
    await ActiveSession.findOneAndUpdate({ username }, { statusLogin: false });

    res.status(200).json({ message: "Logout berhasil" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const changeUserDetail = async (req, res) => {
  console.log("--- 4. CONTROLLER changeUserDetail TERCAPAI ---");
  // Grab data from request body
  const { userId, nama, lokasi, username, role, password } = req.body;

  // Check userId is provided
  if (!userId) {
    return res.status(400).json({ error: "User ID is required." });
  }

  // Check at least one field to update
  if (!nama && !lokasi && !username && !role && !password) {
    return res
      .status(400)
      .json({ error: "At least one field must be provided to update." });
  }

  try {
    // Find user by ID
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: "User Tidak Ditemukan" });
    }

    // Check if new username already exists (jika username diubah)
    if (username && username !== user.username) {
      const exist = await User.findOne({ username });
      if (exist) {
        return res.status(400).json({ error: "Username is already taken." });
      }
    }

    // Prepare updates
    const updates = {};
    if (nama) updates.nama = nama;
    if (lokasi) updates.lokasi = lokasi;
    if (username) updates.username = username;
    if (role) updates.role = role;

    // Hash password if provided
    if (password) {
      const salt = await bcrypt.genSalt(15);
      const hashed = await bcrypt.hash(password, salt);
      updates.password = hashed;
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true },
    ).select("-password"); // Exclude password dari response

    // Send response
    res.status(200).json({
      message: "User details updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export {
  registerUser,
  loginUser,
  getUser,
  changeRoleUser,
  changePassword,
  deleteUser,
  showUser,
  changeusername,
  searchUser,
  searchUserByusername,
  changeName,
  updateUser,
  logoutUser,
  changeUserDetail,
};
