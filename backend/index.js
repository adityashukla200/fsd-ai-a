const dns = require('dns').promises;   // or just require('dns') in older Node
dns.setServers(['8.8.8.8', '1.1.1.1']);


const { error } = require('console');
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

//design schema for user
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

const user = mongoose.model('User', userSchema);

app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

app.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const newUser = new user({ username, email, password });
        await newUser.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
       // console.error('Error registering user:', err);
        res.status(400).json({ error: error.message });
    } 
});

app.get('/users', async (req, res) => {
    try {
        const users = await user.find();
        res.json(users);
    } catch (err) {
       // console.error('Error fetching users:', err);
        res.status(500).json({ error: 'Internal server error' });
    } 
});

//delete user by name
app.delete('/users/:username', async (req, res) => {
    try {
        const { username } = req.params;
        const result = await user.deleteOne({ username });
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        // console.error('Error deleting user:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

//update user by name
app.put('/users/:username', async (req, res) => {
    try {
        const { username } = req.params;
        const { email, password } = req.body;
        const result = await user.updateOne({ username }, { email, password });
        if (result.nModified === 0) {
            return res.status(404).json({ error: 'User not found or no changes made' });
        } 
        res.json({ message: 'User updated successfully' });
    } catch (err) {
        // console.error('Error updating user:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});