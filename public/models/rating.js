const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ratingSchema = new Schema({
    albumName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 10 },
    comment: { type: String, required: false }
}, {timestamps: false});

const Rating = mongoose.model("Rating", ratingSchema);
module.exports = Rating;