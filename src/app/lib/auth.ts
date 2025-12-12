import { NextAuthOptions, getServerSession } from 'next-auth';
import CredentialProvider from 'next-auth/providers/credentials';
import { UserType } from '@/const/types/use.type';
import { API_URL } from '@/const/settings';
import { JWT } from 'next-auth/jwt';

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 60 * 60,
  },
  providers: [
    CredentialProvider({
      credentials: {
        email: { label: 'email', type: 'email' },
        password: { label: 'password', type: 'password' },
        remember: { label: 'Remember', type: 'text' },
      },
      async authorize(credentials): Promise<UserType | null> {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required');
        }

        try {
          const response = await fetch(`${API_URL}/api/auth/sign-in`, {
            method: 'post',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: credentials?.email,
              password: credentials?.password,
              remeber: credentials?.remember,
            }),
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Invalid credentials');
          }

          return await response.json();
        } catch (error) {
          console.error('Error during authorization:', error);
          throw new Error('Invalid email or password');
        }
      }
    }),
  ],
  pages: {
    signIn: '/sign-in',
  },
  callbacks: {
    async jwt({ token, user }) {
      const loginUser = user as UserType;
      if (loginUser) {
        const {
          id,
          image,
          email,
          username,
          accessToken,
          refreshToken,
          expiresIn,
        } = loginUser;

        return {
          ...token,
          id,
          picture: image,
          email,
          username,
          accessToken,
          refreshToken,
          expiresIn: Date.now() + ((expiresIn || 3600) * 1000),
        };
      }

      const expandedToken = token as JWT as {
        accessToken?: string;
        refreshToken?: string;
        expiresIn?: number;
      };
      if (expandedToken.expiresIn && Date.now() < expandedToken.expiresIn) {
        return expandedToken;
      }

      if (expandedToken.refreshToken) {
        try {
          const response = await fetch(`${API_URL}/api/auth/refresh`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              refresh_token: expandedToken.refreshToken,
            }),
          });
          
          if (response.ok) {
            const refreshedTokens = await response.json();
            
            expandedToken.accessToken = refreshedTokens.accessToken;
            expandedToken.expiresIn = Date.now() + (refreshedTokens.expiresIn || 3600) * 1000;
            
            if (refreshedTokens.refreshToken) {
              expandedToken.refreshToken = refreshedTokens.refreshToken;
            }
            
            return expandedToken;
          }
        } catch (error) {
          console.error('Error refreshing access token:', error);
          return {
            ...expandedToken,
            accessToken: undefined,
            expiresIn: undefined,
          };
        }
      }
      
      return {
        ...expandedToken,
        accessToken: undefined,
        expiresIn: undefined,
      };
    },
    async session({ session, token }) {
      session.user = {
        name: token.username as string | null | undefined,
        email: token.email as string | null | undefined,
        image: token.picture as string | null | undefined,
      };
      (session as typeof session & { accessToken?: string }).accessToken = (token as JWT & { accessToken?: string }).accessToken;
      (session as typeof session & { refreshToken?: string }).refreshToken = (token as JWT & { refreshToken?: string }).refreshToken || undefined;

      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export const getAuthSession = () => getServerSession(authOptions)
