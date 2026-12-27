const express = require("express");

const router = express.Router();

const {
    getCustomers
} = require("../controllers/customerController");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

// Admin Authentication
router.use(protect);
router.use(admin);

// Get All Customers
router.get("/", getCustomers);

module.exports = router;