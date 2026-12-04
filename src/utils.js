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