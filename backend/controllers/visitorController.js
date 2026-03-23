const Visitor = require("../models/Visitor");

// GET ALL VISITORS (For specific Admin)
exports.getVisitors = async (req, res) => {
    try {
        const visitors = await Visitor.find({ adminId: req.params.userId }).sort({ _id: -1 });
        res.json(visitors);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ADD VISITOR
exports.addVisitor = async (req, res) => {
    try {
        const { adminId, data, entryTime, date, status } = req.body;
        const newVisitor = new Visitor({ adminId, data, entryTime, exitTime: '-', date, status });
        await newVisitor.save();
        res.json(newVisitor);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// CHECKOUT VISITOR
exports.checkoutVisitor = async (req, res) => {
    try {
        const { id } = req.params;
        const exitTime = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        await Visitor.findByIdAndUpdate(id, { 
            status: "Checked Out", 
            exitTime: exitTime 
        });
        
        res.json({ message: "Visitor checked out", exitTime });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};