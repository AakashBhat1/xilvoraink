import { orderAddressSchema, PAYMENT_PREFERENCES } from '@xilvoraink/contracts';
import { z } from 'zod';

/** The address rules are the server's own. */
export const checkoutFormSchema = orderAddressSchema.extend({
  paymentPreference: z.enum(PAYMENT_PREFERENCES),
  termsAccepted: z.boolean().refine(Boolean, 'Please accept the terms to place your order.'),
});

export type CheckoutForm = z.input<typeof checkoutFormSchema>;
export type CheckoutValues = z.output<typeof checkoutFormSchema>;
