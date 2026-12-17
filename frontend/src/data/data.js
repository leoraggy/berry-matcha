export const calculateProcessingFee = (subtotal) => {
  const subtotalCents = Math.round(subtotal * 100);
  const feeCents =
    Math.ceil((subtotalCents + 30) / (1 - 0.029)) - subtotalCents;
  return feeCents / 100;
};
