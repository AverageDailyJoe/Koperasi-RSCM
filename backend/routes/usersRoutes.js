import express from 'express'
import { registerUser, loginUser, changePassword, changeName, changeusername, getUser, searchUserByusername, changeRoleUser, updateUser, logoutUser, changeUserDetail, deleteUser } from '../controllers/usersController.js'
import User from '../models/UserModel.js'
import auth from '../middlewares/auth.js'

// Creating an instance of Express router
const router = express.Router()

// Register user route
router.post('/register', registerUser)

// Login user route
router.post('/login', loginUser)

router.put('/update-details', auth, changeUserDetail)

router.put('/:id', auth, updateUser)

// In your backend routes (e.g., routes/users.js)
router.get('/role', async (req, res) => {
    try {
      const { username } = req.query;
  
      if (!username) {
        return res.status(400).json({ error: 'username is required' });
      }
  
      const user = await User.findOne({ username }).select('role');
  
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
  
      res.status(200).json({ role: user.role });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  router.get('/', async (req, res) => {
    const { nama } = req.query;
    try {
        const user = await User.findOne({ nama }); // Pastikan field `nama` ada di database
        if (!user) {
            return res.status(404).json({ message: "Silahkan Cari Username User" });
        }
        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

router.get("/total-users", async (req, res) => {
    try {
      const totalUsers = await User.countDocuments(); // Menghitung jumlah user
      res.json({ totalUsers });
    } catch (error) {
      console.error("Error fetching total users:", error);
      res.status(500).json({ error: "Gagal mengambil jumlah user" });
    }
  });
  
router.put('/changepassword/:id', changePassword)

router.put('/changeusername/:id', auth, changeusername)

router.put('/changerole/:id', auth, changeRoleUser)

router.put('/changename/:id', auth, changeName)

router.get('/all-user', auth, getUser)

router.get('/search-user/:username', auth, searchUserByusername)

router.put('/session/logout', auth, logoutUser)

router.put('/update-details', auth, changeUserDetail)

router.delete('/:id', auth, deleteUser);
export { router as usersRoutes }