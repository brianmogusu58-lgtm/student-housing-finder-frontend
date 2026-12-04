// Turns a failed API reply into a list of messages to show the user.
// Laravel sends validation problems as { message, errors: { field: [..] } }.
export function getErrorMessages(err) {
  const data = err.response?.data;

  if (data?.errors) {
    return Object.values(data.errors).flat();
  }
  if (data?.message) {
    return [data.message];
  }
  return ['Something went wrong. Please try again.'];
}

// The room types the backend accepts, with the names we show people
export const ROOM_TYPES = [
  { value: 'bedsitter', label: 'Bedsitter' },
  { value: 'single_room', label: 'Single room' },
  { value: 'one_bedroom', label: 'One bedroom' },
  { value: 'two_bedroom', label: 'Two bedroom' },
  { value: 'hostel', label: 'Hostel' },
];

export function roomTypeLabel(value) {
  return ROOM_TYPES.find((type) => type.value === value)?.label ?? value;
}

// 6500.00 becomes "KES 6,500"
export function formatPrice(price) {
  return `KES ${Number(price).toLocaleString('en-KE')}`;
}