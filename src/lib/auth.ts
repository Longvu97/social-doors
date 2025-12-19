import { NextAuthOptions, getServerSession } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { API_URL } from '@/const/settings';

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 60 * 60 * 24,
  },
  providers: [
    CredentialsProvider({
      credentials: {
        email: { label: 'email', type: 'email' },
        password: { label: 'password', type: 'password' },
        remember: { label: 'Remember', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required');
        }

        try {
          const response = await fetch(`${API_URL}/api/auth/sign-in`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
              remember: credentials.remember,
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
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.username = user.username;
        token.picture = user.image;
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.expiresIn = Date.now() + ((user.expiresIn || 3600) * 1000);

        return token;
      }

      // Token still valid
      if (token.expiresIn && Date.now() < token.expiresIn) {
        return token;
      }

      // Token expired, try to refresh
      if (token.refreshToken) {
        try {
          const response = await fetch(`${API_URL}/api/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              refresh_token: token.refreshToken,
            }),
          });
          
          if (response.ok) {
            const refreshedTokens = await response.json();
            
            token.accessToken = refreshedTokens.accessToken;
            token.expiresIn = Date.now() + (refreshedTokens.expiresIn || 3600) * 1000;
            
            if (refreshedTokens.refreshToken) {
              token.refreshToken = refreshedTokens.refreshToken;
            }
            
            return token;
          }
        } catch (error) {
          console.error('Error refreshing access token:', error);
        }
      }
      
      return {
        ...token,
        accessToken: undefined,
        refreshToken: undefined,
        expiresIn: undefined,
      };
    },
    async session({ session, token }) {
      // Pass token data to session
      session.user.id = token.id;
      session.user.name = token.username;
      session.user.email = token.email;
      session.user.image = token.picture;
      session.accessToken = token.accessToken;
      session.refreshToken = token.refreshToken;

      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export const getAuthSession = () => getServerSession(authOptions);
