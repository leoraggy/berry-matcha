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

export function formatPhoneNumber(value) {
  // Strip all non-digit characters and limit to 10 digits
  const digits = value.replace(/\D/g, "").substring(0, 10);

  const areaCode = digits.substring(0, 3);
  const middle = digits.substring(3, 6);
  const last = digits.substring(6, 10);

  if (digits.length > 6) {
    return `(${areaCode}) ${middle}-${last}`;
  }
  if (digits.length > 3) {
    return `(${areaCode}) ${middle}`;
  }
  if (digits.length > 0) {
    return `(${areaCode}`;
  }
  return "";
}
