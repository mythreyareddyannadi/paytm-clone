import mongoose from 'mongoose';

mongoose.connect('mongodb+srv://mythreyareddy:8LZYoC7JAnyAID9M@cluster0.iktptpa.mongodb.net/')

const userSchema = mongoose.Schema({
    username: String,
    password: String,
    firstName: String,
    lastName: String
})

const User = mongoose.model("User", userSchema);

module.exports = {
    User
}