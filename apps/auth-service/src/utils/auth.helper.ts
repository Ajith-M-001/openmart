/* eslint-disable @nx/enforce-module-boundaries */
import crypto from 'crypto';
import { ValidationError } from '../../../../packages/error-handler';
import { NextFunction } from 'express';
import redis from '../../../../packages/libs/redis';
import { sendMail } from './sendMail';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRegistrationData = (
  data: any,
  userType: 'user' | 'seller'
) => {
  const { name, email, password, phone_number, country } = data;

  if (
    !name ||
    !email ||
    !password ||
    (userType === 'seller' && (!phone_number || !country))
  ) {
    throw new ValidationError('missing required fields');
  }

  if (!emailRegex.test(email)) {
    throw new ValidationError('invalid email');
  }
};

export const checkOtpRestriction = async (
  email: string,
  next: NextFunction
) => {
  if (await redis.get(`otp_lock:${email}`)) {
    throw new ValidationError(
      'accounts locked due to multiple failed attempts, try again in 5 minutes'
    );
  }

  if (await redis.get(`otp_spam_lock:${email}`)) {
    throw new ValidationError('Too many OTP requests. Please try again later');
  }

  if (await redis.get(`otp_coolDown:${email}`)) {
    throw new ValidationError('Please wait for 30 seconds before trying again');
  }
};

export const trackOtpRequests = async (email: string, next: NextFunction) => {
  const OTP_REQUEST_KEY = `otp_request_count:${email}`;
  const otpRequests = parseInt((await redis.get(OTP_REQUEST_KEY)) || '0');
  if (otpRequests >= 2) {
    await redis.set(`otp_spam_lock:${email}`, 'locked', 'EX', 300);
    throw new ValidationError(
      'Too many OTP requests. Please try again later in 5 minutes'
    );
  }

  await redis.set(OTP_REQUEST_KEY, otpRequests + 1, 'EX', 300);
};

export const sendOtp = async (
  name: string,
  email: string,
  template: string
) => {
  const otp = crypto.randomInt(1000, 9999).toString();
  await sendMail(email, 'Verify Your Email', template, { name, otp });
  await redis.set(`otp:${email}`, otp, 'EX', 300);
  await redis.set(`otp_coolDown:${email}`, 'true', 'EX', 30);
};
