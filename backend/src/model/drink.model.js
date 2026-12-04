import mongoose from "mongoose";

const drinkSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  description: String,
  isAvailable: {
    type: Boolean,
    default: true,
  },
  allergens: String,
  imageLink: {
    type: String,
    default:
      "https://storage.googleapis.com/berry-matcha-photos/coconut-matcha-fake.jpg",
  },
});

export default mongoose.model("Drink", drinkSchema);
