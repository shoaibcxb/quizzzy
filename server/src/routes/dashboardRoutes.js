const express = require("express");
const { getCreatorDashboard } = require("../controllers/dashboardController");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", auth, getCreatorDashboard);

module.exports = router;
