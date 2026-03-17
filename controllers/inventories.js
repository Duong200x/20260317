const inventoryModel = require('../schemas/inventories');

const getAll = async (req, res) => {
    try {
        const inventories = await inventoryModel.find({}).populate('product');
        res.status(200).json(inventories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getById = async (req, res) => {
    try {
        const inventory = await inventoryModel.findById(req.params.id).populate('product');
        if (!inventory) return res.status(404).json({ message: 'Inventory not found' });
        res.status(200).json(inventory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const addStock = async (req, res) => {
    try {
        const { product, quantity } = req.body;
        const updated = await inventoryModel.findOneAndUpdate(
            { product },
            { $inc: { stock: quantity } },
            { new: true, upsert: true }
        );
        res.status(200).json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const removeStock = async (req, res) => {
    try {
        const { product, quantity } = req.body;
        // First check if enough stock
        const inv = await inventoryModel.findOne({ product });
        if (!inv || inv.stock < quantity) {
            return res.status(400).json({ message: 'Insufficient stock' });
        }
        const updated = await inventoryModel.findOneAndUpdate(
            { product },
            { $inc: { stock: -quantity } },
            { new: true }
        );
        res.status(200).json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const reservation = async (req, res) => {
    try {
        const { product, quantity } = req.body;
        const inv = await inventoryModel.findOne({ product });
        if (!inv || inv.stock < quantity) {
            return res.status(400).json({ message: 'Insufficient stock to reserve' });
        }
        const updated = await inventoryModel.findOneAndUpdate(
            { product },
            { 
                $inc: { 
                    stock: -quantity,
                    reserved: quantity 
                } 
            },
            { new: true }
        );
        res.status(200).json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const sold = async (req, res) => {
    try {
        const { product, quantity } = req.body;
        const inv = await inventoryModel.findOne({ product });
        if (!inv || inv.reserved < quantity) {
            return res.status(400).json({ message: 'Insufficient reserved stock to mark as sold' });
        }
        const updated = await inventoryModel.findOneAndUpdate(
            { product },
            { 
                $inc: { 
                    reserved: -quantity,
                    soldCount: quantity 
                } 
            },
            { new: true }
        );
        res.status(200).json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAll,
    getById,
    addStock,
    removeStock,
    reservation,
    sold
};
