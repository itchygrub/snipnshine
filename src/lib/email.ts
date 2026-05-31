import { Resend } from "resend"

// Lazy initialization — only created when first email is sent, not at module load.
// This prevents build failures when RESEND_API_KEY is absent during `next build`.
let resendClient: Resend | null = null

function getResendClient(): Resend {
  if (!resendClient) {
    if (!process.env.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY environment variable is not set")
    }
    resendClient = new Resend(process.env.RESEND_API_KEY)
  }
  return resendClient
}

// Booking data type for email templates
export type BookingWithDetails = {
  id: string
  confirmationToken: string
  date: Date
  startTime: string
  endTime: string
  service: {
    name: string
    price: number
    durationMinutes: number
  }
  specialist: {
    name: string
  }
  client: {
    firstName: string
    lastName: string
    email: string
    phone?: string | null
  }
}

function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date)
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price)
}

/**
 * Send booking confirmation email
 * Fire-and-forget: errors are logged but don't block booking creation
 */
export async function sendBookingConfirmation(booking: BookingWithDetails): Promise<void> {
  const baseUrl = getBaseUrl()
  const cancelUrl = `${baseUrl}/booking/${booking.confirmationToken}?action=cancel`
  const rescheduleUrl = `${baseUrl}/booking/${booking.confirmationToken}?action=reschedule`

  await getResendClient().emails.send({
    from: process.env.EMAIL_FROM || "SnipNshine <noreply@snipnshine.hair>",
    to: [booking.client.email],
    subject: "Booking Confirmation - SnipNshine",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #f9fafb; padding: 30px; border-radius: 8px;">
            <h1 style="color: #7c3aed; margin-bottom: 20px;">Your Booking is Confirmed! 🎉</h1>
            <p>Hi ${booking.client.firstName},</p>
            <p>Great news! Your appointment has been successfully booked at SnipNshine.</p>

            <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #7c3aed;">
              <h2 style="margin-top: 0; color: #7c3aed;">Booking Details</h2>
              <table style="width: 100%;">
                <tr>
                  <td style="padding: 8px 0;"><strong>Service:</strong></td>
                  <td>${booking.service.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Specialist:</strong></td>
                  <td>${booking.specialist.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Date:</strong></td>
                  <td>${formatDate(booking.date)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Time:</strong></td>
                  <td>${booking.startTime} - ${booking.endTime}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Duration:</strong></td>
                  <td>${booking.service.durationMinutes} minutes</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Price:</strong></td>
                  <td>${formatPrice(Number(booking.service.price))}</td>
                </tr>
              </table>
            </div>

            <p style="margin-top: 20px;">Need to make changes? No problem!</p>
            <div style="margin: 20px 0;">
              <a href="${rescheduleUrl}" style="display: inline-block; background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-right: 10px;">Reschedule</a>
              <a href="${cancelUrl}" style="display: inline-block; background-color: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Cancel Booking</a>
            </div>

            <p style="color: #666; font-size: 14px; margin-top: 30px;">
              If you have any questions, please reply to this email or call us.
            </p>
          </div>
        </body>
      </html>
    `,
  })
}

/**
 * Send booking cancellation email
 */
export async function sendBookingCancellation(booking: BookingWithDetails): Promise<void> {
  await getResendClient().emails.send({
    from: process.env.EMAIL_FROM || "SnipNshine <noreply@snipnshine.hair>",
    to: [booking.client.email],
    subject: "Booking Cancelled - SnipNshine",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #fef2f2; padding: 30px; border-radius: 8px;">
            <h1 style="color: #ef4444; margin-bottom: 20px;">Booking Cancelled</h1>
            <p>Hi ${booking.client.firstName},</p>
            <p>Your booking at SnipNshine has been cancelled.</p>

            <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
              <h2 style="margin-top: 0; color: #ef4444;">Cancelled Booking Details</h2>
              <table style="width: 100%;">
                <tr>
                  <td style="padding: 8px 0;"><strong>Service:</strong></td>
                  <td>${booking.service.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Date:</strong></td>
                  <td>${formatDate(booking.date)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Time:</strong></td>
                  <td>${booking.startTime} - ${booking.endTime}</td>
                </tr>
              </table>
            </div>

            <p>We're sorry to see you go! If you'd like to rebook, visit our website anytime.</p>
            <p style="margin-top: 20px;">
              <a href="${getBaseUrl()}/book" style="display: inline-block; background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Book Again</a>
            </p>
          </div>
        </body>
      </html>
    `,
  })
}

/**
 * Send booking rescheduled email with updated details
 */
/**
 * Send admin notification email when a new booking is created (BOOK-03)
 * Fire-and-forget: errors are logged but don't block booking creation
 */
export async function sendBookingNotificationToAdmin(booking: BookingWithDetails): Promise<void> {
  // Get admin email from env or find first User
  const adminEmail = process.env.ADMIN_EMAIL

  if (!adminEmail) {
    console.warn("ADMIN_EMAIL not set — skipping admin booking notification")
    return
  }

  await getResendClient().emails.send({
    from: process.env.EMAIL_FROM || "SnipNshine <noreply@snipnshine.hair>",
    to: [adminEmail],
    subject: `New Booking: ${booking.client.firstName} ${booking.client.lastName} - ${booking.service.name} on ${formatDate(booking.date)}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #f9fafb; padding: 30px; border-radius: 8px;">
            <h1 style="color: #7c3aed; margin-bottom: 20px;">New Booking Received</h1>
            <p>A new appointment has been booked at SnipNshine.</p>

            <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #7c3aed;">
              <h2 style="margin-top: 0; color: #7c3aed;">Booking Details</h2>
              <table style="width: 100%;">
                <tr>
                  <td style="padding: 8px 0;"><strong>Client:</strong></td>
                  <td>${booking.client.firstName} ${booking.client.lastName}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Email:</strong></td>
                  <td>${booking.client.email}</td>
                </tr>
                ${booking.client.phone ? `
                <tr>
                  <td style="padding: 8px 0;"><strong>Phone:</strong></td>
                  <td>${booking.client.phone}</td>
                </tr>
                ` : ""}
                <tr>
                  <td style="padding: 8px 0;"><strong>Service:</strong></td>
                  <td>${booking.service.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Specialist:</strong></td>
                  <td>${booking.specialist.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Date:</strong></td>
                  <td>${formatDate(booking.date)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Time:</strong></td>
                  <td>${booking.startTime} - ${booking.endTime}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Price:</strong></td>
                  <td>${formatPrice(Number(booking.service.price))}</td>
                </tr>
              </table>
            </div>

            <p style="color: #666; font-size: 14px; margin-top: 30px;">
              Log in to your admin dashboard to confirm or manage this booking.
            </p>
          </div>
        </body>
      </html>
    `,
  })
}

/**
 * Send appointment reminder email
 * 24 hours before the appointment, clients receive a reminder
 */
export async function sendAppointmentReminder(booking: BookingWithDetails): Promise<void> {
  const baseUrl = getBaseUrl()
  const rescheduleUrl = `${baseUrl}/booking/${booking.confirmationToken}?action=reschedule`
  const cancelUrl = `${baseUrl}/booking/${booking.confirmationToken}?action=cancel`

  await getResendClient().emails.send({
    from: process.env.EMAIL_FROM || "SnipNshine <noreply@snipnshine.hair>",
    to: [booking.client.email],
    subject: "Reminder: Your appointment at SnipNshine is tomorrow",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #faf5ff; padding: 30px; border-radius: 8px;">
            <h1 style="color: #7c3aed; margin-bottom: 20px;">Appointment Reminder ⏰</h1>
            <p>Hi ${booking.client.firstName},</p>
            <p>This is a friendly reminder that you have an appointment scheduled at SnipNshine <strong>tomorrow</strong>.</p>

            <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #7c3aed;">
              <h2 style="margin-top: 0; color: #7c3aed;">Your Appointment</h2>
              <table style="width: 100%;">
                <tr>
                  <td style="padding: 8px 0;"><strong>Service:</strong></td>
                  <td>${booking.service.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Specialist:</strong></td>
                  <td>${booking.specialist.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Date:</strong></td>
                  <td>${formatDate(booking.date)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Time:</strong></td>
                  <td>${booking.startTime} - ${booking.endTime}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Price:</strong></td>
                  <td>${formatPrice(Number(booking.service.price))}</td>
                </tr>
              </table>
            </div>

            <p style="margin-top: 20px;">Need to reschedule or cancel? No problem!</p>
            <div style="margin: 20px 0;">
              <a href="${rescheduleUrl}" style="display: inline-block; background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-right: 10px;">Reschedule</a>
              <a href="${cancelUrl}" style="display: inline-block; background-color: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Cancel</a>
            </div>

            <p style="color: #666; font-size: 14px; margin-top: 30px;">
              We look forward to seeing you! If you have any questions, please reply to this email.
            </p>
          </div>
        </body>
      </html>
    `,
  })
}

export async function sendBookingRescheduled(booking: BookingWithDetails): Promise<void> {
  const baseUrl = getBaseUrl()
  const cancelUrl = `${baseUrl}/booking/${booking.confirmationToken}?action=cancel`
  const rescheduleUrl = `${baseUrl}/booking/${booking.confirmationToken}?action=reschedule`

  await getResendClient().emails.send({
    from: process.env.EMAIL_FROM || "SnipNshine <noreply@snipnshine.hair>",
    to: [booking.client.email],
    subject: "Booking Updated - SnipNshine",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #f0fdf4; padding: 30px; border-radius: 8px;">
            <h1 style="color: #22c55e; margin-bottom: 20px;">Booking Updated ✓</h1>
            <p>Hi ${booking.client.firstName},</p>
            <p>Your booking at SnipNshine has been rescheduled with the following changes:</p>

            <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #22c55e;">
              <h2 style="margin-top: 0; color: #22c55e;">Updated Booking Details</h2>
              <table style="width: 100%;">
                <tr>
                  <td style="padding: 8px 0;"><strong>Service:</strong></td>
                  <td>${booking.service.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Specialist:</strong></td>
                  <td>${booking.specialist.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>New Date:</strong></td>
                  <td>${formatDate(booking.date)}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>New Time:</strong></td>
                  <td>${booking.startTime} - ${booking.endTime}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0;"><strong>Price:</strong></td>
                  <td>${formatPrice(Number(booking.service.price))}</td>
                </tr>
              </table>
            </div>

            <p style="margin-top: 20px;">Need to make more changes?</p>
            <div style="margin: 20px 0;">
              <a href="${rescheduleUrl}" style="display: inline-block; background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-right: 10px;">Reschedule Again</a>
              <a href="${cancelUrl}" style="display: inline-block; background-color: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Cancel Booking</a>
            </div>
          </div>
        </body>
      </html>
    `,
  })
}

/**
 * Send review request email after booking completion
 * Fire-and-forget: errors are logged but don't block booking completion
 */
export async function sendReviewRequest(booking: BookingWithDetails): Promise<void> {
  const baseUrl = getBaseUrl()
  const reviewUrl = `${baseUrl}/review/${booking.confirmationToken}`

  await getResendClient().emails.send({
    from: process.env.EMAIL_FROM || "SnipNshine <noreply@snipnshine.hair>",
    to: [booking.client.email],
    subject: "How was your experience at snipNshine?",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #f9fafb; padding: 30px; border-radius: 8px;">
            <h1 style="color: #7c3aed; margin-bottom: 20px;">We hope you enjoyed your visit! 🌟</h1>
            <p>Hi ${booking.client.firstName},</p>
            <p>Thank you for choosing SnipNshine! We hope you loved your ${booking.service.name} session with ${booking.specialist.name}.</p>

            <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #7c3aed;">
              <h2 style="margin-top: 0; color: #7c3aed;">How was your experience?</h2>
              <p>Your feedback helps us improve and lets other clients know about our services.</p>
              <p style="margin-top: 15px;">Would you take a moment to leave a review?</p>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${reviewUrl}" style="display: inline-block; background-color: #7c3aed; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold;">Leave a Review</a>
            </div>

            <p style="color: #666; font-size: 14px; margin-top: 20px;">
              If you have any questions or concerns, please reply to this email. We'd love to hear from you!
            </p>
          </div>
        </body>
      </html>
    `,
  })
}