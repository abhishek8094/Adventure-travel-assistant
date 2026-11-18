import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  AppScreen,
  AppearanceSelector,
  BrandHeader,
  Notice,
  PageHeading,
  PrimaryButton,
  TextField,
} from '@/components/adventure-ui';
import { useAuth } from '@/contexts/auth-context';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function AccountScreen() {
  const { colors } = useAppTheme();
  const { user, isLoading, isConfigured, loadError, signIn, signUp, signOut } = useAuth();
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);

  const submit = async () => {
    setMessage(null);
    setIsSubmitting(true);
    try {
      if (isCreatingAccount) {
        if (!displayName.trim()) {
          throw new Error('Add your name to create an account.');
        }
        const signedIn = await signUp(email.trim(), password, displayName);
        setMessage({
          tone: 'success',
          text: signedIn
            ? 'Your account is ready. Happy planning!'
            : 'Account created. Check your email to confirm your address, then sign in.',
        });
      } else {
        await signIn(email.trim(), password);
        setMessage({ tone: 'success', text: 'You’re signed in. Your trips are ready.' });
      }
    } catch (cause) {
      setMessage({
        tone: 'error',
        text: cause instanceof Error ? cause.message : 'We could not complete that request.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setMessage(null);
    setIsSubmitting(true);
    try {
      await signOut();
      setMessage({ tone: 'success', text: 'You’re signed out.' });
    } catch (cause) {
      setMessage({
        tone: 'error',
        text: cause instanceof Error ? cause.message : 'We could not sign you out.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppScreen>
      <BrandHeader />
      <PageHeading
        eyebrow="Your adventure starts here"
        title={user ? 'Welcome back' : 'Your account'}
        subtitle={user ? 'Your saved places and trip plans, all in one place.' : 'Sign in to save ideas and plan your next trip.'}
      />

      <AppearanceSelector />

      {!isConfigured ? (
        <View style={[styles.setupCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.setupLabel, { color: colors.primary }]}>ONE-TIME SETUP</Text>
          <Text style={[styles.setupTitle, { color: colors.text }]}>Connect your Supabase project</Text>
          <Text style={[styles.setupBody, { color: colors.muted }]}>
            Add your project URL and publishable key to a local `.env` file, then restart Expo.
            The setup steps and database migration are in the README.
          </Text>
          <Notice>Use only a Supabase publishable key in the app. Never add a service-role key here.</Notice>
        </View>
      ) : null}

      {loadError ? <Notice tone="error">Could not restore your sign-in: {loadError}</Notice> : null}
      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}

      {user ? (
        <View style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
            <Text style={[styles.avatarText, { color: colors.accentText }]}>{(user.email?.[0] ?? 'A').toUpperCase()}</Text>
          </View>
          <View style={styles.profileDetails}>
            <Text style={[styles.profileTitle, { color: colors.text }]}>
              {typeof user.user_metadata.display_name === 'string'
                ? user.user_metadata.display_name
                : 'Adventure traveler'}
            </Text>
            <Text style={[styles.profileEmail, { color: colors.muted }]}>{user.email}</Text>
          </View>
          <PrimaryButton variant="secondary" onPress={() => void handleSignOut()} loading={isSubmitting}>
            Sign out
          </PrimaryButton>
        </View>
      ) : isConfigured ? (
        <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.formTitle, { color: colors.text }]}>{isCreatingAccount ? 'Join the journey' : 'Good to have you back'}</Text>
          {isCreatingAccount ? (
            <TextField
              label="Your name"
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="How should we call you?"
              autoComplete="name"
              returnKeyType="next"
            />
          ) : null}
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="next"
          />
          <TextField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="At least 8 characters"
            secureTextEntry
            autoComplete={isCreatingAccount ? 'new-password' : 'current-password'}
            textContentType={isCreatingAccount ? 'newPassword' : 'password'}
            onSubmitEditing={() => void submit()}
            returnKeyType="go"
          />
          {!isCreatingAccount ? (
            <PrimaryButton
              variant="quiet"
              onPress={() => {
                setMessage(null);
                router.push('/forgot-password');
              }}>
              Forgot password?
            </PrimaryButton>
          ) : null}
          <PrimaryButton
            onPress={() => void submit()}
            loading={isSubmitting}
            disabled={isLoading || !email.trim() || password.length < 8}>
            {isCreatingAccount ? 'Create account' : 'Sign in'}
          </PrimaryButton>
          <Text style={[styles.switchPrompt, { color: colors.muted }]}>
            {isCreatingAccount ? 'Already have an account?' : 'New around here?'}
          </Text>
          <PrimaryButton
            variant="quiet"
            onPress={() => {
              setMessage(null);
              setIsCreatingAccount((current) => !current);
            }}>
            {isCreatingAccount ? 'Sign in instead' : 'Create an account'}
          </PrimaryButton>
        </View>
      ) : null}

      <View style={[styles.privacyNote, { backgroundColor: colors.subtle }]}>
        <Text style={[styles.privacyTitle, { color: colors.text }]}>Your plans stay yours.</Text>
        <Text style={[styles.privacyBody, { color: colors.muted }]}>
          Trip and saved-adventure data is scoped to your account using Supabase row-level security.
        </Text>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  setupCard: {
    padding: 20,
    gap: 13,
    borderRadius: 24,
    backgroundColor: '#fff',
    borderColor: '#E4E7DC',
    borderWidth: 1,
  },
  setupLabel: {
    color: '#235A49',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.7,
  },
  setupTitle: {
    color: '#183B32',
    fontSize: 21,
    fontWeight: '800',
  },
  setupBody: {
    color: '#747C72',
    fontSize: 14,
    lineHeight: 21,
  },
  formCard: {
    padding: 20,
    gap: 16,
    borderRadius: 24,
    backgroundColor: '#fff',
    borderColor: '#E4E7DC',
    borderWidth: 1,
  },
  formTitle: {
    color: '#183B32',
    fontSize: 20,
    fontWeight: '800',
  },
  switchPrompt: {
    marginBottom: -11,
    color: '#747C72',
    fontSize: 13,
    textAlign: 'center',
  },
  profileCard: {
    padding: 19,
    gap: 15,
    alignItems: 'center',
    borderRadius: 24,
    backgroundColor: '#fff',
    borderColor: '#E4E7DC',
    borderWidth: 1,
  },
  avatar: {
    width: 62,
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: '#D7EDB5',
  },
  avatarText: {
    color: '#183B32',
    fontSize: 24,
    fontWeight: '800',
  },
  profileDetails: {
    alignItems: 'center',
    gap: 4,
  },
  profileTitle: {
    color: '#183B32',
    fontSize: 18,
    fontWeight: '800',
  },
  profileEmail: {
    color: '#747C72',
    fontSize: 13,
  },
  privacyNote: {
    padding: 17,
    gap: 6,
    borderRadius: 18,
    backgroundColor: '#ECEEE5',
  },
  privacyTitle: {
    color: '#183B32',
    fontSize: 14,
    fontWeight: '800',
  },
  privacyBody: {
    color: '#747C72',
    fontSize: 12,
    lineHeight: 18,
  },
});
