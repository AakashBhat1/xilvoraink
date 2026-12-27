import { zodResolver } from '@hookform/resolvers/zod';
import type { InquiryReceipt } from '@xilvoraink/contracts';
import { useRef, useState } from 'react';
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import { showFormError } from '../account/formErrors';
import { ApiError, apiSend } from '../api/client';
import type { z } from 'zod';
import { useHumanCheck } from './useHumanCheck';

interface MessageFormOptions<Input extends FieldValues, Output extends object> {
  endpoint: '/contact' | '/library-inquiries';
  schema: z.ZodType<Output, Input>;
  defaultValues: DefaultValues<Input>;
  /** What is sent, when the form has fields the server does not know. */
  toRequest: (values: Output) => object;
}

export interface SentMessage<Output> {
  receipt: InquiryReceipt;
  values: Output;
}

/**
 * A form whose message is saved once. Sending the same content again after a lost answer uses the
 * same key, so the server returns the first receipt.
 */
export function useMessageForm<Input extends FieldValues, Output extends object>(
  options: MessageFormOptions<Input, Output>,
) {
  const { endpoint, schema, defaultValues, toRequest } = options;
  const form = useForm<Input, unknown, Output>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  const [sent, setSent] = useState<SentMessage<Output>>();
  const [touched, setTouched] = useState(false);
  const attempt = useRef<{ content: string; key: string }>(undefined);
  const { token, problem, renew, retry, widget } = useHumanCheck(touched);

  const submit = form.handleSubmit(async (values) => {
    if (problem) {
      form.setError('root', { message: problem });
      retry();
      return;
    }
    const request = toRequest(values);
    const content = JSON.stringify(request);
    if (attempt.current?.content !== content) {
      attempt.current = { content, key: crypto.randomUUID() };
    }
    try {
      const receipt = await apiSend<InquiryReceipt>('POST', endpoint, {
        ...request,
        idempotencyKey: attempt.current.key,
        ...(token ? { turnstileToken: token } : {}),
      });
      setSent({ receipt, values });
    } catch (error: unknown) {
      const fields = error instanceof ApiError ? (Object.keys(error.fields) as Path<Input>[]) : [];
      const known = fields.filter((name) => name in values);
      showFormError(form.setError, known, error);
    } finally {
      renew();
    }
  });

  const startAgain = () => {
    attempt.current = undefined;
    form.reset(defaultValues);
    setSent(undefined);
  };

  return {
    ...form,
    sent,
    submit,
    startAgain,
    securityCheck: widget,
    /** Put these on the form element: the security check starts when someone begins to fill it in. */
    formProps: { noValidate: true, onFocus: () => setTouched(true) },
  };
}
