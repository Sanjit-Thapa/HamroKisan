import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private mailerService: MailerService) {}

  async sendVerificationEmail(email: string, name: string, token: string, appUrl: string) {
    const url = `${appUrl}/auth/verify-email?token=${token}`;// Construct the verification URL using the provided app URL and token, allowing the user to click the link in the email to verify their email address and activate their account
    await this.mailerService.sendMail({
      to: email,
      subject: 'Verify your HamroKisan account',
      template: 'verify-email',
      context: { name, url },
    });
  }
}