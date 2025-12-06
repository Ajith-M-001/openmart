/* eslint-disable @nx/enforce-module-boundaries */
import { NextFunction, Request, Response } from 'express';
import { ValidationError } from '../../../../packages/error-handler';
import {
  checkOtpRestriction,
  sendOtp,
  trackOtpRequests,
  validateRegistrationData,
} from '../utils/auth.helper';
import prisma from '../../../../packages/libs/prisma';

export const userRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    validateRegistrationData(req.body, 'user');
    const { name, email } = req.body;
    const existingUser = await prisma.users.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      throw new ValidationError('User already exists');
    }

    await checkOtpRestriction(email, next);
    await trackOtpRequests(email, next);
    await sendOtp(name, email, 'user-activation-mail');
    return res
      .status(200)
      .json({ message: 'OTP sent successfully,please verify' });
  } catch (error) {
    return next(error);
  }
};
