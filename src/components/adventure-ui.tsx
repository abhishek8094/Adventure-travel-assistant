import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState, type PropsWithChildren, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ScrollViewProps,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppearance, type AppearanceMode } from '@/contexts/appearance-context';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/contexts/auth-context';
import { useSavedAdventures } from '@/contexts/saved-adventures-context';
import type { Adventure } from '@/lib/adventure-types';

export const Palette = {
  ink: '#183B32',
  forest: '#235A49',
  moss: '#A8C7A0',
  lime: '#D7EDB5',
  paper: '#F6F4ED',
  card: '#FFFFFF',
  muted: '#747C72',
  line: '#E4E7DC',
  orange: '#D27647',
  red: '#A44339',
} as const;

export function AppScreen({
  children,
  contentContainerStyle,
  ...props
}: PropsWithChildren<ScrollViewProps>) {
  const { colors } = useAppTheme();
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        {...props}
        style={[styles.screen, { backgroundColor: colors.background }]}
        contentContainerStyle={[styles.screenContent, contentContainerStyle]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.content}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function BrandHeader({ action }: { action?: ReactNode }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.brandHeader}>
      <View style={styles.brandMark}>
        <Image
          accessibilityLabel="Wild Roam mountain and trail logo"
          contentFit="contain"
          source={require('@/assets/images/splash-icon.png')}
          style={styles.brandMarkImage}
        />
      </View>
      <Text style={[styles.brandName, { color: colors.text }]}>WILD{'\n'}ROAM</Text>
      <View style={styles.headerAction}>{action}</View>
    </View>
  );
}

export function PageHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.pageHeading}>
      {eyebrow ? <Text style={[styles.eyebrow, { color: colors.primary }]}>{eyebrow}</Text> : null}
      <Text style={[styles.pageTitle, { color: colors.text }]}>{title}</Text>
      {subtitle ? <Text style={[styles.pageSubtitle, { color: colors.muted }]}>{subtitle}</Text> : null}
    </View>
  );
}

export function AppearanceSelector() {
  const { mode, setMode, colors } = useAppearance();
  const [error, setError] = useState<string | null>(null);
  const options: { label: string; value: AppearanceMode; icon: string }[] = [
    { label: 'System', value: 'system', icon: '◐' },
    { label: 'Light', value: 'light', icon: '☼' },
    { label: 'Dark', value: 'dark', icon: '☾' },
  ];

  const selectMode = async (value: AppearanceMode) => {
    setError(null);
    try {
      await setMode(value);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save your appearance setting.');
    }
  };

  return (
    <View style={[styles.appearanceCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.appearanceHeading}>
        <Text style={[styles.appearanceTitle, { color: colors.text }]}>Appearance</Text>
        <Text style={[styles.appearanceDescription, { color: colors.muted }]}>
          Choose a look or follow your device.
        </Text>
      </View>
      <View style={[styles.appearanceOptions, { backgroundColor: colors.subtle }]}>
        {options.map((option) => {
          const selected = mode === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityLabel={option.label}
              accessibilityState={{ selected }}
              onPress={() => void selectMode(option.value)}
              style={[
                styles.appearanceOption,
                selected && { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
              ]}>
              <Text style={[styles.appearanceIcon, { color: selected ? colors.primary : colors.muted }]}>
                {option.icon}
              </Text>
              <Text style={[styles.appearanceLabel, { color: selected ? colors.text : colors.muted }]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={[styles.appearanceError, { color: colors.danger }]}>{error}</Text> : null}
    </View>
  );
}

export function PrimaryButton({
  children,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  style,
}: PropsWithChildren<{
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger';
  style?: ViewStyle;
}>) {
  const { colors } = useAppTheme();
  const variantStyle = {
    primary: styles.primaryButton,
    secondary: styles.secondaryButton,
    quiet: styles.quietButton,
    danger: styles.dangerButton,
  }[variant];
  const themedButtonStyle = {
    primary: { backgroundColor: colors.primary },
    secondary: { backgroundColor: colors.accent },
    quiet: { backgroundColor: 'transparent' },
    danger: { backgroundColor: colors.dangerSurface },
  }[variant];
  const textStyle = {
    primary: styles.primaryButtonText,
    secondary: styles.secondaryButtonText,
    quiet: styles.quietButtonText,
    danger: styles.dangerButtonText,
  }[variant];
  const themedTextStyle = {
    primary: { color: colors.primaryText },
    secondary: { color: colors.accentText },
    quiet: { color: colors.primary },
    danger: { color: colors.danger },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variantStyle,
        themedButtonStyle,
        (disabled || loading) && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
        style,
      ]}>
      {loading ? <ActivityIndicator color={variant === 'primary' ? colors.primaryText : colors.text} /> : null}
      <Text style={[textStyle, themedTextStyle]}>{children}</Text>
    </Pressable>
  );
}

export function TextField({
  label,
  style,
  secureTextEntry,
  ...props
}: TextInputProps & { label: string }) {
  const { colors } = useAppTheme();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPasswordField = secureTextEntry === true;

  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.text }]}>{label}</Text>
      <View style={styles.fieldInputWrap}>
        <TextInput
          {...props}
          secureTextEntry={isPasswordField ? !isPasswordVisible : secureTextEntry}
          placeholderTextColor={colors.muted}
          style={[
            styles.textField,
            isPasswordField && styles.textFieldWithToggle,
            { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            style,
          ]}
          accessibilityLabel={label}
        />
        {isPasswordField ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            onPress={() => setIsPasswordVisible((current) => !current)}
            style={styles.passwordToggle}>
            <Text style={[styles.passwordToggleText, { color: colors.primary }]}>
              {isPasswordVisible ? '🙈 Hide' : '👁 Show'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function Pill({
  label,
  selected = false,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useAppTheme();
  const themedPill = { backgroundColor: selected ? colors.accent : colors.subtle };
  const content = (
    <Text style={[styles.pillText, selected && styles.pillTextSelected, { color: selected ? colors.accentText : colors.text }]}>
      {label}
    </Text>
  );

  if (!onPress) {
    return <View style={[styles.pill, themedPill]}>{content}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.pill, themedPill]}>
      {content}
    </Pressable>
  );
}

export function AdventureCard({
  adventure,
  onPress,
  compact = false,
}: {
  adventure: Adventure;
  onPress?: () => void;
  compact?: boolean;
}) {
  const { colors } = useAppTheme();
  const openAdventure = onPress ?? (() => router.push(`/adventure/${adventure.id}`));

  return (
    <View style={[styles.adventureCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${adventure.title}`}
        onPress={openAdventure}
        style={({ pressed }) => pressed && styles.cardPressed}>
        <View style={[styles.cardImageWrap, compact && styles.compactImageWrap]}>
          {adventure.imageUrl ? (
            <Image
              source={{ uri: adventure.imageUrl }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={180}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, styles.imageFallback, { backgroundColor: colors.imageFallback }]} />
          )}
          <View style={styles.imageShade} />
          <View style={styles.imageLabels}>
            <Pill label={adventure.activityType} selected />
            <Pill label={adventure.difficulty} />
          </View>
          <View style={styles.cardImageCaption}>
            <Text style={styles.destinationLabel}>{adventure.destination}</Text>
            <Text style={styles.imageTitle}>{adventure.title}</Text>
          </View>
        </View>
      </Pressable>

      <View style={styles.cardFooter}>
        <View style={styles.cardFacts}>
          <Text style={[styles.cardDescription, { color: colors.muted }]} numberOfLines={2}>
            {adventure.description}
          </Text>
          <Text style={[styles.durationText, { color: colors.primary }]}>
            {adventure.durationMinutes
              ? `${Math.round(adventure.durationMinutes / 60)} hr${adventure.durationMinutes >= 120 ? 's' : ''} · `
              : ''}
            {adventure.activityType}
          </Text>
        </View>
        <SaveAdventureButton adventureId={adventure.id} title={adventure.title} />
      </View>
    </View>
  );
}

export function SaveAdventureButton({
  adventureId,
  title,
}: {
  adventureId: string;
  title: string;
}) {
  const { colors } = useAppTheme();
  const { user, isConfigured } = useAuth();
  const { savedIds, isLoading, toggleSaved } = useSavedAdventures();
  const [actionError, setActionError] = useState<string | null>(null);
  const isSaved = savedIds.includes(adventureId);

  const handleSave = async () => {
    setActionError(null);
    if (!user || !isConfigured) {
      router.push('/account');
      return;
    }
    try {
      await toggleSaved(adventureId);
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Could not update your saved list.');
    }
  };

  return (
    <View style={styles.saveControl}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isSaved ? `Remove ${title} from saved` : `Save ${title}`}
        accessibilityState={{ selected: isSaved, disabled: isLoading }}
        disabled={isLoading}
        onPress={() => void handleSave()}
        style={({ pressed }) => [styles.saveButton, { backgroundColor: colors.background }, pressed && styles.buttonPressed]}>
        <Text style={[styles.saveButtonText, { color: colors.text }, isSaved && styles.saveButtonTextActive]}>
          {isSaved ? '♥' : '♡'}
        </Text>
      </Pressable>
      {actionError ? <Text style={[styles.inlineError, { color: colors.danger }]}>{actionError}</Text> : null}
    </View>
  );
}

export function Notice({
  children,
  tone = 'info',
}: PropsWithChildren<{ tone?: 'info' | 'error' | 'success' }>) {
  const { colors } = useAppTheme();
  const style = tone === 'error' ? styles.errorNotice : tone === 'success' ? styles.successNotice : styles.infoNotice;
  const themedStyle =
    tone === 'error'
      ? { backgroundColor: colors.dangerSurface, borderColor: colors.danger }
      : tone === 'success'
        ? { backgroundColor: colors.successSurface, borderColor: colors.border }
        : { backgroundColor: colors.subtle, borderColor: colors.border };
  return (
    <View style={[styles.notice, style, themedStyle]}>
      <Text style={[styles.noticeText, { color: tone === 'error' ? colors.danger : colors.text }]}>{children}</Text>
    </View>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.emptyState, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.accent }]}>
        <Text style={[styles.emptyIconText, { color: colors.accentText }]}>↗</Text>
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.emptyBody, { color: colors.muted }]}>{body}</Text>
      {action ? <View style={styles.emptyAction}>{action}</View> : null}
    </View>
  );
}

export function LoadingState({ label = 'Loading your adventures…' }: { label?: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.loadingState}>
      <ActivityIndicator color={colors.primary} />
      <Text style={[styles.loadingText, { color: colors.muted }]}>{label}</Text>
    </View>
  );
}

export function SectionTitle({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      {action}
    </View>
  );
}

export function BackButton({ label = 'Back' }: { label?: string }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => router.back()}
      style={styles.backButton}>
      <Text style={[styles.backButtonText, { color: colors.primary }]}>‹</Text>
      <Text style={[styles.backButtonLabel, { color: colors.primary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.paper,
  },
  screen: {
    flex: 1,
    backgroundColor: Palette.paper,
  },
  screenContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 36,
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 720,
    gap: 24,
  },
  brandHeader: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#183B32',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkImage: {
    width: 32,
    height: 32,
  },
  brandName: {
    color: Palette.ink,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    lineHeight: 12,
  },
  headerAction: {
    marginLeft: 'auto',
  },
  pageHeading: {
    gap: 7,
  },
  eyebrow: {
    color: Palette.forest,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  pageTitle: {
    color: Palette.ink,
    fontSize: 36,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -1.2,
  },
  pageSubtitle: {
    color: Palette.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  appearanceCard: {
    padding: 17,
    gap: 14,
    borderRadius: 21,
    borderWidth: 1,
  },
  appearanceHeading: {
    gap: 4,
  },
  appearanceTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  appearanceDescription: {
    fontSize: 12,
    lineHeight: 17,
  },
  appearanceOptions: {
    padding: 4,
    flexDirection: 'row',
    gap: 4,
    borderRadius: 15,
  },
  appearanceOption: {
    flex: 1,
    minHeight: 54,
    paddingHorizontal: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 12,
  },
  appearanceIcon: {
    fontSize: 16,
  },
  appearanceLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  appearanceError: {
    fontSize: 12,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
  },
  primaryButton: {
    backgroundColor: Palette.ink,
  },
  secondaryButton: {
    backgroundColor: Palette.lime,
  },
  quietButton: {
    minHeight: 40,
    paddingHorizontal: 12,
    backgroundColor: 'transparent',
  },
  dangerButton: {
    backgroundColor: '#F5E7E2',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButtonText: {
    color: Palette.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  quietButtonText: {
    color: Palette.forest,
    fontSize: 14,
    fontWeight: '700',
  },
  dangerButtonText: {
    color: Palette.red,
    fontSize: 14,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    color: Palette.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  fieldInputWrap: {
    position: 'relative',
  },
  textField: {
    minHeight: 50,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Palette.line,
    borderRadius: 15,
    backgroundColor: Palette.card,
    color: Palette.ink,
    fontSize: 15,
  },
  textFieldWithToggle: {
    paddingRight: 68,
  },
  passwordToggle: {
    position: 'absolute',
    right: 12,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  passwordToggleText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#EEF0E8',
  },
  pillSelected: {
    backgroundColor: Palette.lime,
  },
  pillText: {
    color: Palette.ink,
    fontSize: 11,
    fontWeight: '700',
  },
  pillTextSelected: {
    color: Palette.ink,
  },
  adventureCard: {
    overflow: 'hidden',
    borderRadius: 24,
    backgroundColor: Palette.card,
    borderWidth: 1,
    borderColor: Palette.line,
  },
  cardImageWrap: {
    height: 232,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#C9D3C4',
  },
  compactImageWrap: {
    height: 190,
  },
  imageFallback: {
    backgroundColor: Palette.moss,
  },
  imageShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(13, 35, 29, 0.20)',
  },
  imageLabels: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    gap: 7,
  },
  cardImageCaption: {
    position: 'absolute',
    left: 17,
    right: 17,
    bottom: 17,
    gap: 4,
  },
  destinationLabel: {
    color: '#F1F4E9',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  imageTitle: {
    color: '#fff',
    fontSize: 24,
    lineHeight: 29,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  cardFooter: {
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardFacts: {
    flex: 1,
    gap: 6,
  },
  cardDescription: {
    color: Palette.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  durationText: {
    color: Palette.forest,
    fontSize: 11,
    fontWeight: '700',
  },
  saveButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: Palette.paper,
  },
  saveControl: {
    alignItems: 'flex-end',
    maxWidth: 130,
  },
  saveButtonText: {
    color: Palette.ink,
    fontSize: 25,
    lineHeight: 29,
  },
  saveButtonTextActive: {
    color: Palette.orange,
  },
  cardPressed: {
    opacity: 0.88,
  },
  inlineError: {
    paddingHorizontal: 15,
    paddingBottom: 12,
    color: Palette.red,
    fontSize: 12,
  },
  notice: {
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
  },
  infoNotice: {
    backgroundColor: '#EAF0E6',
    borderColor: '#DCE6D5',
  },
  errorNotice: {
    backgroundColor: '#F8EBE8',
    borderColor: '#EED3CF',
  },
  successNotice: {
    backgroundColor: '#E6F1E4',
    borderColor: '#D1E4CE',
  },
  noticeText: {
    color: Palette.ink,
    fontSize: 13,
    lineHeight: 19,
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 40,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Palette.line,
    backgroundColor: Palette.card,
    gap: 12,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.lime,
  },
  emptyIconText: {
    color: Palette.ink,
    fontSize: 25,
    fontWeight: '700',
  },
  emptyTitle: {
    color: Palette.ink,
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyBody: {
    maxWidth: 340,
    color: Palette.muted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  emptyAction: {
    paddingTop: 4,
  },
  loadingState: {
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: Palette.muted,
    fontSize: 13,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sectionTitle: {
    color: Palette.ink,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    minHeight: 40,
  },
  backButtonText: {
    color: Palette.forest,
    fontSize: 30,
    lineHeight: 34,
  },
  backButtonLabel: {
    color: Palette.forest,
    fontSize: 13,
    fontWeight: '700',
  },
});
