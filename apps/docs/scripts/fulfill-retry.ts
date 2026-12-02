// Finishes whatever an order still needs (issue and email the license, or revoke after a refund
// or dispute), for when a webhook failed more times than the provider retries.
//   pnpm fulfill:retry <orderId>      (the order id from the logs: orders.id, a UUID)
// Reads apps/docs/.env.local. Safe to run more than once.
import { z } from "zod";
import { retryOrder } from "../src/server/store/fulfillment";

const orderId = z.uuid().safeParse(process.argv[2]);
if (!orderId.success) {
  console.error("Usage: pnpm fulfill:retry <orderId>  (a UUID from the fulfillment logs)");
  process.exit(1);
}
try {
  console.log(`Order ${orderId.data}: ${await retryOrder(orderId.data)}`);
  process.exit(0);
} catch {
  // The fulfillment log line above has the (redacted) reason.
  console.error(`Order ${orderId.data}: failed, see the error logged above.`);
  process.exit(1);
}
