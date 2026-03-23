const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const visitorController = require("../controllers/visitorController");

// Auth Routes
router.post("/auth/register", authController.register);
router.post("/auth/login", authController.login);
router.post("/auth/config", authController.updateConfig);

// Visitor Routes
router.get("/visitors/:userId", visitorController.getVisitors);
router.post("/visitors", visitorController.addVisitor);
router.put("/visitors/checkout/:id", visitorController.checkoutVisitor);

module.exports = router;