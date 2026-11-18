import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  AppScreen,
  BackButton,
  BrandHeader,
  Notice,
  PageHeading,
  PrimaryButton,
  TextField,
} from '@/components/adventure-ui';
import { useAuth } from '@/contexts/auth-context';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function ForgotPasswordScreen() {
  const { colors } = useAppTheme();
  const { isConfigured, isLoading, resetPasswordForEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);

  const submit = async () => {
    setMessage(null);
    setIsSubmitting(true);
    try {
      await resetPasswordForEmail(email);
      setMessage({
        tone: 'success',
        text: 'Password reset instructions were sent. Check your inbox and follow the secure link to continue.',
      });
      setEmail('');
    } catch (cause) {
      setMessage({
        tone: 'error',
        text: cause instanceof Error ? cause.message : 'We could not send the reset email.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppScreen>
      <BrandHeader action={<BackButton label="Back" />} />
      <PageHeading
        eyebrow="Account access"
        title="Forgot your password?"
        subtitle="We’ll send a secure reset link to the email connected to your account."
      />

      {!isConfigured ? (
        <View style={[styles.setupCard, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
          <Text style={[styles.setupTitle, { color: colors.text }]}>Supabase setup required</Text>
          <Text style={[styles.setupBody, { color: colors.muted }]}>
            Connect your project URL and publishable key in a local environment file before sending reset emails.
          </Text>
        </View>
      ) : null}

      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}

      <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType="done"
          onSubmitEditing={() => void submit()}
        />

        <PrimaryButton
          onPress={() => void submit()}
          loading={isSubmitting}
          disabled={isLoading || !isConfigured || !email.trim()}>
          Send reset link
        </PrimaryButton>

        <PrimaryButton variant="quiet" onPress={() => router.back()}>
          Back to sign in
        </PrimaryButton>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  setupCard: {
    padding: 20,
    gap: 10,
    borderRadius: 24,
    borderWidth: 1,
  },
  setupTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  setupBody: {
    fontSize: 14,
    lineHeight: 21,
  },
  formCard: {
    padding: 20,
    gap: 16,
    borderRadius: 24,
    borderWidth: 1,
  },
});
