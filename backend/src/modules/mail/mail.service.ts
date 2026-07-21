import { Injectable, Logger } from '@nestjs/common';
import { ServiceType } from '../../common/enums/appointment.enum';
import { PaymentMethod } from '../../common/enums/payment-method.enum';
import { BirdClient } from '@messagebird/sdk';
import { Inject } from '@nestjs/common';

const SERVICE_LABELS: Record<ServiceType, string> = {
  [ServiceType.VIDANGE]: 'Vidange (Oil Change)',
  [ServiceType.LAVAGE]: 'Lavage (Car Wash)',
  [ServiceType.CONTROLE_TECHNIQUE]: 'Contrôle Technique',
};

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CARTE_AGILIS]: 'Carte Agilis',
  [PaymentMethod.CARTE_BON]: 'Carte Bon',
  [PaymentMethod.BON_VALEUR]: 'Bon Valeur',
};

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(@Inject('BIRD_CLIENT') private readonly birdClient: BirdClient) {}

  async sendTicketConfirmation(email: string, ticketData: any): Promise<void> {
    try {
      await this.birdClient.email.send({
        from: 'onboarding@messagebird.dev',
        to: [email],
        subject: `Queue Ticket Confirmed — ${ticketData.ticketNumber}`,
        html: this.buildTicketHtml(ticketData),
      });
      this.logger.log(`Ticket confirmation email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send ticket confirmation to ${email}`,
        error,
      );
      throw error;
    }
  }

  async sendBookingConfirmation(
    email: string,
    bookingData: any,
  ): Promise<void> {
    try {
      await this.birdClient.email.send({
        from: 'onboarding@messagebird.dev',
        to: [email],
        subject: `Appointment Confirmed — ${this.formatServiceLabel(bookingData.serviceType)}`,
        html: this.buildBookingHtml(bookingData),
      });
      this.logger.log(`Booking confirmation email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send booking confirmation to ${email}`,
        error,
      );
      throw error;
    }
  }

  async sendDeclineNotification(email: string, ticketData: any): Promise<void> {
    try {
      await this.birdClient.email.send({
        from: 'onboarding@messagebird.dev',
        to: [email],
        subject: `Ticket Declined — ${ticketData.ticketNumber}`,
        html: this.buildDeclineHtml(ticketData),
      });
      this.logger.log(`Decline notification email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send decline notification to ${email}`,
        error,
      );
    }
  }

  private formatServiceLabel(serviceType: ServiceType): string {
    return SERVICE_LABELS[serviceType] ?? serviceType;
  }

  private formatPaymentMethod(paymentMethod: PaymentMethod): string {
    return PAYMENT_LABELS[paymentMethod] ?? paymentMethod;
  }

  private formatDate(date: Date | string): string {
    return new Date(date).toLocaleString('fr-TN', {
      dateStyle: 'full',
      timeStyle: 'short',
    });
  }

  private buildTicketHtml(ticketData: any): string {
    const serviceLabel = this.formatServiceLabel(ticketData.serviceType);
    const paymentLabel = this.formatPaymentMethod(ticketData.paymentMethod);
    const stationName = ticketData.stationName || ticketData.stationId;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Ticket Confirmation</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#241E20;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f4f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:#241E20;padding:28px 32px;">
              <h1 style="margin:0;color:#FEF102;font-size:24px;">Agil Smart Station</h1>
              <p style="margin:8px 0 0;color:#ffffff;opacity:0.85;font-size:14px;">Your queue ticket is confirmed</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px;font-size:16px;">Hello,</p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#444;">
                You have successfully joined the virtual queue. Here are your ticket details:
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fafafa;border-radius:8px;padding:20px;">
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Ticket Number</td>
                  <td style="padding:8px 0;font-size:16px;font-weight:bold;text-align:right;">${ticketData.ticketNumber}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Station</td>
                  <td style="padding:8px 0;font-size:14px;text-align:right;">${stationName}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Service</td>
                  <td style="padding:8px 0;font-size:14px;text-align:right;">${serviceLabel}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Payment Method</td>
                  <td style="padding:8px 0;font-size:14px;text-align:right;">${paymentLabel}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Position in Queue</td>
                  <td style="padding:8px 0;font-size:14px;text-align:right;">#${ticketData.position}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Estimated Wait</td>
                  <td style="padding:8px 0;font-size:14px;text-align:right;">~${ticketData.estimatedWaitMinutes} min</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Status</td>
                  <td style="padding:8px 0;font-size:14px;text-align:right;text-transform:capitalize;">${ticketData.status}</td>
                </tr>
              </table>
              <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#888;">
                You will receive a notification when your ticket is called. Please arrive on time to keep your spot.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background:#fafafa;padding:20px 32px;text-align:center;font-size:12px;color:#999;">
              &copy; Agil Smart Station — Smart booking &amp; virtual queues
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  }

  private buildBookingHtml(bookingData: any): string {
    const serviceLabel = this.formatServiceLabel(bookingData.serviceType);
    const scheduledAt = this.formatDate(bookingData.scheduledAt);
    const clientName = bookingData.clientName ?? 'Valued Customer';

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Appointment Confirmation</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#241E20;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f4f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:#241E20;padding:28px 32px;">
              <h1 style="margin:0;color:#FEF102;font-size:24px;">Agil Smart Station</h1>
              <p style="margin:8px 0 0;color:#ffffff;opacity:0.85;font-size:14px;">Your appointment is confirmed</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px;font-size:16px;">Hello ${clientName},</p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#444;">
                Your service appointment has been booked successfully. Please find the details below:
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fafafa;border-radius:8px;padding:20px;">
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Service</td>
                  <td style="padding:8px 0;font-size:14px;text-align:right;">${serviceLabel}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Scheduled Date</td>
                  <td style="padding:8px 0;font-size:14px;text-align:right;">${scheduledAt}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Duration</td>
                  <td style="padding:8px 0;font-size:14px;text-align:right;">${bookingData.slotDuration} min</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Status</td>
                  <td style="padding:8px 0;font-size:14px;text-align:right;text-transform:capitalize;">${bookingData.status}</td>
                </tr>
              </table>
              <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#888;">
                Please arrive a few minutes before your scheduled time. If you need to cancel or reschedule, do so from the Agil app.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background:#fafafa;padding:20px 32px;text-align:center;font-size:12px;color:#999;">
              &copy; Agil Smart Station — Smart booking &amp; virtual queues
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  }

  private buildDeclineHtml(ticketData: any): string {
    const serviceLabel = this.formatServiceLabel(ticketData.serviceType);
    const stationName = ticketData.stationName || ticketData.stationId;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Ticket Declined</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#241E20;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f4f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
          <tr>
            <td style="background:#241E20;padding:28px 32px;">
              <h1 style="margin:0;color:#FEF102;font-size:24px;">Agil Smart Station</h1>
              <p style="margin:8px 0 0;color:#ffffff;opacity:0.85;font-size:14px;">Ticket Declined</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px;font-size:16px;">Hello,</p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#444;">
                Your ticket <strong>${ticketData.ticketNumber}</strong> has been declined because you did not arrive at the counter within the allowed waiting time.
              </p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fafafa;border-radius:8px;padding:20px;">
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Ticket Number</td>
                  <td style="padding:8px 0;font-size:16px;font-weight:bold;text-align:right;">${ticketData.ticketNumber}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Station</td>
                  <td style="padding:8px 0;font-size:14px;text-align:right;">${stationName}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:14px;color:#666;">Service</td>
                  <td style="padding:8px 0;font-size:14px;text-align:right;">${serviceLabel}</td>
                </tr>
              </table>
              <p style="margin:24px 0 0;font-size:15px;line-height:1.6;color:#444;">
                Please book a new ticket if you still need this service.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background:#fafafa;padding:20px 32px;text-align:center;font-size:12px;color:#999;">
              &copy; Agil Smart Station — Smart booking &amp; virtual queues
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  }
}
