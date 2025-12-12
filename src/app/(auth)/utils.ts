import * as yup from 'yup';

const validateEmail = (_: unknown, value: string) => yup
  .string()
  .trim()
  .email('The input is not a valid email')
  .validate(value);

export const emailRules = [{ validator: validateEmail }];

export const passwordRules = [
  { required: true, message: 'Please enter your password' },
  { min: 8, message: 'Your password is too short' },
  { max: 256, message: 'Your password is too long' },
];

