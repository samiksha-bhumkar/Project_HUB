import React from "react";
import NotificationToast from "./NotificationToast";

export default function NotificationContainer({ notifications, onRemove }) {
  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-md">
      {notifications.map((notification, index) => (
        <div
          key={notification.id}
          style={{ 
            animationDelay: `${index * 0.1}s`,
            transform: `translateY(${index * 10}px)`
          }}
        >
          <NotificationToast
            notification={notification}
            onClose={() => onRemove(notification.id)}
          />
        </div>
      ))}
    </div>
  );
}

