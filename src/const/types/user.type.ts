import { User as NextAuthUser } from 'next-auth'

export type UserType = NextAuthUser & {
  accessToken?: string;
  refreshToken?: string;
  expiresIn?: number;
  password: string;
  username: string;
  email: string;
  verified: boolean;
  verificationExpiresAt: string;
  codeHash: string;
};
