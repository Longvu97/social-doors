import path from 'node:path';
import nunjucks from 'nunjucks';
import { SendEmailCommand, SendEmailCommandInput } from '@aws-sdk/client-ses';

import sesClient from './aws/sesClient';
import { SOURCE_MAIL } from '@/const/settings';

type EmailTemplateMap = {
  confirm: { code: string };
};

function compileTemplate<T extends keyof EmailTemplateMap>(name: T, data: EmailTemplateMap[T]) {
  console.log('compileTemplate', 'Init', { name });
  const absoluteFilePath = path.resolve(process.cwd(), 'src/emails', `${name}.html`);
  const content = nunjucks.render(absoluteFilePath, data);

  return content;
}

export async function sendMail<T extends keyof EmailTemplateMap>(
  email: string,
  template: T,
  data: EmailTemplateMap[T]
) {
  const body = compileTemplate(template, data);

  const input: SendEmailCommandInput = {
    Destination: {
      ToAddresses: [email],
    },
    Message: {
      Body: {
        Html: { Charset: 'UTF-8', Data: body },
      },
      Subject: {
        Charset: 'UTF-8',
        Data: 'Verify your email address',
      },
    },
    Source: SOURCE_MAIL,
  };

  await sesClient.send(new SendEmailCommand(input));
}
