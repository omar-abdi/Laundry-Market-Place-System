# Laundry Marketplace — Feature Status

## Jira

### User

- Signup, login, logout, profile view/edit, and password reset by email.
- Laundry/service browsing, cart, and order placement.
- Pickup dates/times are checked against each laundry's pickup days and hours (Africa/Mogadishu time).
- Customers can reschedule or cancel pending orders and receive order status notifications.
- Cash-on-pickup/delivery orders use USD, show an order receipt, and expose payment status.
- Customers can review a laundry after a completed order; one review is allowed per order.

### Owner

- Laundry/profile, service, and employee management (including employee editing).
- Order queue with status and text filtering; owners can update order status and assign employees.
- Owners can set pickup weekdays and opening/closing times.
- Owners can record cash as paid once an order is ready or completed.

### Admin

- Dashboard summary for users, owners, laundries, orders, and collected payments.
- Existing user, owner, and laundry lists support status management; admin can register owners and laundries.
- Existing user management includes account editing and status controls.

## Remaining work

### Marketplace

- Add an admin order-oversight and dispute workflow.
- Add explicit pending-approval states for new owner/laundry applications; current admin controls activate or deactivate existing records.
- Decide whether to add online/mobile-money payments; current checkout is cash-only.
- Add configurable marketplace commission and refund/cancellation policy.
- Add an audit log for admin/owner changes.
- Add pickup-date filtering and downloadable order/revenue reports for owners.
- Add Privacy Policy and Terms pages.

### Operations and release

- Run security review and end-to-end production smoke tests.
- Configure and verify the Resend sender/domain for password-reset emails.
- Set up database backups, error logging, and service monitoring.
- Deployment is complete; verify production environment variables and the live user/order flows after each release.

## Notes

- The payment method selected for this release is cash on pickup/delivery, with prices in USD. No card or mobile-money processor is connected.
- Password reset requires `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `FRONTEND_URL` in the backend environment.
- Pickup windows are configured in Mogadishu time; the backend also enforces them for new orders and reschedules.
