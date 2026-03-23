const User = require("../models/User");

// REGISTER
exports.register = async (req, res) => {
    try {
        const { username, password, phone, email, purpose } = req.body;
        const existingUser = await User.findOne({ username });
        if (existingUser) return res.status(400).json({ message: "User already exists" });

        const newUser = new User({ username, password, phone, email, purpose });
        await newUser.save();
        res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// LOGIN
exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });

        if (!user || user.password !== password) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        // Return user info AND their saved config (columns)
        res.json({ 
            message: "Login successful", 
            userId: user._id, 
            purpose: user.purpose, 
            config: user.config 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// UPDATE CONFIG (Save Columns)
exports.updateConfig = async (req, res) => {
    try {
        const { userId, config } = req.body;
        await User.findByIdAndUpdate(userId, { config });
        res.json({ message: "Configuration saved" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};