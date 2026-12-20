export const message = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
};

export const eventMessage = (event: Event): string => {
  if (event instanceof ErrorEvent && event.message !== "") {
    return event.message;
  }
  return event.type;
};
