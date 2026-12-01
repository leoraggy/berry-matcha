import mongoose from "mongoose";

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const timeIntervalSchema = new mongoose.Schema(
  {
    open: {
      type: String,
      required: true,
      match: [TIME_REGEX, "Open time must be in HH:mm format"],
    },
    close: {
      type: String,
      required: true,
      validate: {
        validator: function (val) {
          const isValidFormat = TIME_REGEX.test(val) || val === "24:00";
          return isValidFormat && val > this.open;
        },
        message: "Close time must be valid HH:mm and later than open time",
      },
    },
  },
  { _id: false },
);

const dailyScheduleSchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
    },
    isClosed: {
      type: Boolean,
      default: false,
    },
    intervals: {
      type: [timeIntervalSchema],
      default: [],
      validate: {
        validator: function (intervals) {
          if (this.isClosed) return intervals.length === 0;
          const sorted = [...intervals].sort((a, b) =>
            a.open.localeCompare(b.open),
          );
          for (let i = 1; i < sorted.length; i++) {
            if (sorted[i].open < sorted[i - 1].close) return false;
          }
          return true;
        },
        message: "Closed days cannot have shifts, and shifts cannot overlap",
      },
    },
  },
  { _id: false },
);

const locationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    address: { type: String, required: true },
    timezone: {
      type: String,
      required: true,
      default: "America/Los_Angeles",
      validate: {
        validator: (value) => {
          try {
            new Intl.DateTimeFormat("en-US", { timeZone: value });
            return true;
          } catch (error) {
            if (error instanceof RangeError) {
              return false;
            }
            throw error;
          }
        },
        message: "Timezone must be a valid IANA timezone.",
      },
    },
    hours: {
      type: [dailyScheduleSchema],
      validate: {
        validator: (days) => days.length === 7,
        message: "Must include all 7 days of the week",
      },
    },
  },
  { timestamps: true },
);

export default mongoose.model("Location", locationSchema);
