const EVENT_NAME = "app:notify";

export const notify = {
  success: (title, message) =>
    window.dispatchEvent(
      new CustomEvent(EVENT_NAME, {
        detail: { type: "success", title, message },
      })
    ),
  error: (title, message) =>
    window.dispatchEvent(
      new CustomEvent(EVENT_NAME, {
        detail: { type: "error", title, message },
      })
    ),
  info: (title, message) =>
    window.dispatchEvent(
      new CustomEvent(EVENT_NAME, {
        detail: { type: "info", title, message },
      })
    ),
};

export const subscribeNotifications = (callback) => {
  const handler = (event) => {
    callback(event.detail);
  };
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
};

