/**
 * Notification & FCM Dispatcher — push notifications, reminders, social
 * notifications. Async delivery goes through the `notifications` queue
 * (jobs/queues.ts) when Redis is configured, inline otherwise.
 */
export { default as remindersRouter } from "../../notifications/reminders.controller.js";
export {
  sendNotification,
  sendConditionalNotification,
  evaluateAndDispatchAllEligible,
} from "../../notifications/notification.service.js";
export { recordSocialNotification } from "../../services/social-notification.service.js";
