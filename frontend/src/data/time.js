export const formatPickupDateTime = (dateValue, timeValue) => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return `${dateValue} at ${timeValue}`;
  }

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
  const [hour, minute] = timeValue.split(":").map(Number);
  const formattedTime = `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;

  return `${formattedDate} at ${formattedTime}`;
};

