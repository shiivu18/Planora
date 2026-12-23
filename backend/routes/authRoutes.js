const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

// Registration API
router.post("/register", registerUser);

// Login API
router.post("/login", loginUser);

// Protected Profile API
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        message: "You are authorized to access this route!",
        userId: req.user.userId
    });
});

module.exports = router;