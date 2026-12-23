import { createTransport } from 'nodemailer';
import { contactEmail } from '../src/data/enquiries.js';

// Keep the SMTP client in the Node runtime, outside the shared API and browser.
export function spacemailTransport(password, factory = createTransport) {
  if (typeof password !== 'string' || !password.trim()) throw Error('Missing Spacemail password');
  return factory({
    host: 'mail.spacemail.com', port: 465, secure: true,
    tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    auth: { user: contactEmail, pass: password },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
    dnsTimeout: 5000, disableFileAccess: true, disableUrlAccess: true,
    logger: false, debug: false
  });
}

export function spacemailSender(vars, factory = createTransport) {
  if (vars.CYRUNE_EMAIL_ENABLED !== 'true' || !vars.SPACEMAIL_PASSWORD?.trim()) return;
  const transport = spacemailTransport(vars.SPACEMAIL_PASSWORD, factory);
  return async ({ requestId, event, replyTo, subject, text }) => {
    // Never take envelope addresses, recipients or headers from the form.
    const messageId = '<' + requestId + '.' + event + '@cyrunecreative.com>';
    const result = await transport.sendMail({
      envelope: { from: contactEmail, to: [contactEmail] },
      from: { name: 'CYRUNE Website', address: contactEmail },
      to: [contactEmail], replyTo: { address: replyTo, name: '' },
      subject, text, messageId
    });
    // An allocated Message-ID alone does not prove that the SMTP server accepted DATA.
    if (result.accepted?.length !== 1 || result.accepted[0] !== contactEmail ||
        result.rejected?.length || !/^250\b/.test(result.response || '')) {
      throw Error('Unconfirmed SMTP delivery');
    }
    return messageId;
  };
}
