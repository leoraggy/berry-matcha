import dotenv from "dotenv";
import mongoose from "mongoose";
import Drink from "./model/drink.model.js";
import Location from "./model/location.model.js";
import Topping from "./model/topping.model.js";
dotenv.config();

const drinks = [
  {
    name: "Iced Matcha Latte",
    price: 6.0,
    category: "Matcha",
    imageLink:
      "https://storage.googleapis.com/berry-matcha-photos/regular-matcha.png",
  },
  {
    name: "Iced Coconut Matcha Latte",
    price: 6.0,
    category: "Matcha",
    imageLink:
      "https://storage.googleapis.com/berry-matcha-photos/coconut-matcha-fake.jpg",
  },
  {
    name: "Iced Strawberry Matcha Latte",
    price: 6.0,
    category: "Matcha",
    imageLink:
      "https://storage.googleapis.com/berry-matcha-photos/strawberry-matcha-2.jpg",
  },
  {
    name: "Iced Banana Matcha Latte",
    price: 6.0,
    category: "Matcha",
    imageLink:
      "https://storage.googleapis.com/berry-matcha-photos/banana-bread.jpg",
  },
  {
    name: "Iced Jasmine Matcha Latte",
    price: 6.0,
    category: "Matcha",
    imageLink: "https://storage.googleapis.com/berry-matcha-photos/jasmine.jpg",
  },
  {
    name: "Iced Thai Tea",
    price: 6.0,
    category: "Tea",
    imageLink:
      "https://storage.googleapis.com/berry-matcha-photos/thai-tea.jpg",
  },
  {
    name: "Iced Coconut Thai Tea",
    price: 6.0,
    category: "Tea",
    imageLink:
      "https://storage.googleapis.com/berry-matcha-photos/coconut-thai.jpg",
  },
];

const locations = [
  {
    name: "Southcenter Macy's Court",
    address: "2800 Southcenter Mall, Seattle, WA 98188",
    timezone: "America/Los_Angeles",
    hours: [
      {
        dayOfWeek: 0,
        isClosed: false,
        intervals: [{ open: "15:00", close: "18:00" }],
      },
      { dayOfWeek: 1, isClosed: true, intervals: [] },
      { dayOfWeek: 2, isClosed: true, intervals: [] },
      { dayOfWeek: 3, isClosed: true, intervals: [] },
      { dayOfWeek: 4, isClosed: true, intervals: [] },
      {
        dayOfWeek: 5,
        isClosed: false,
        intervals: [{ open: "15:00", close: "19:00" }],
      },
      {
        dayOfWeek: 6,
        isClosed: false,
        intervals: [{ open: "14:00", close: "19:00" }],
      },
    ],
  },
  {
    name: "Ellensburg",
    address: "1900 N. Brooklane St Apt i3",
    timezone: "America/Los_Angeles",
    hours: [
      { dayOfWeek: 0, isClosed: true, intervals: [] },
      {
        dayOfWeek: 1,
        isClosed: false,
        intervals: [
          { open: "09:00", close: "10:00" },
          { open: "16:00", close: "17:00" },
        ],
      },
      {
        dayOfWeek: 2,
        isClosed: false,
        intervals: [{ open: "10:00", close: "17:00" }],
      },
      {
        dayOfWeek: 3,
        isClosed: false,
        intervals: [
          { open: "09:00", close: "11:00" },
          { open: "16:00", close: "17:00" },
        ],
      },
      {
        dayOfWeek: 4,
        isClosed: false,
        intervals: [{ open: "10:00", close: "17:00" }],
      },
      { dayOfWeek: 5, isClosed: true, intervals: [] },
      { dayOfWeek: 6, isClosed: true, intervals: [] },
    ],
  },
];

const seedDatabase = async () => {
  try {
    if (!process.env.CONNECTION_STRING) {
      throw new Error("CONNECTION_STRING must be set before seeding.");
    }

    await mongoose.connect(process.env.CONNECTION_STRING);
    console.log(`Connected to database "${mongoose.connection.name}".`);

    await Promise.all([
      Drink.insertMany(drinks),
      Location.insertMany(locations),
      Topping.create({ name: "Cream Topping", isAvailable: true }),
    ]);

    const availableDrinks = await Drink.find().sort({ name: 1 });
    if (availableDrinks.length === 0) {
      throw new Error("Cannot seed example orders without drinks.");
    }

    console.log(
      `Seeded ${drinks.length} drinks, ${locations.length} locations with weekly hours, 1 topping.`,
    );
  } catch (error) {
    console.error("Failed to reset and seed the database:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

await seedDatabase();
