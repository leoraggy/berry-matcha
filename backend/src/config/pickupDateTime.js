const pickupTimeZone = "America/Los_Angeles";
const pickupTimeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: pickupTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

const getTimeZoneOffset = (date) => {
  const parts = Object.fromEntries(
    pickupTimeFormatter
      .formatToParts(date)
      .filter(({ type }) => type !== "literal")
      .map(({ type, value }) => [type, Number(value)]),
  );
  const representedAsUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return representedAsUtc - date.getTime();
};

export const toPickupDateTime = (dateValue, timeValue) => {
  const [year, month, day] = dateValue.split("-").map(Number);
  const [hour, minute] = timeValue.split(":").map(Number);
  const localAsUtc = Date.UTC(year, month - 1, day, hour, minute);
  const offset = getTimeZoneOffset(new Date(localAsUtc));
  return new Date(localAsUtc - offset);
};
