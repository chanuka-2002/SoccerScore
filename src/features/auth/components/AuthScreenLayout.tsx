import type { PropsWithChildren, ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '../../../components/ScreenContainer';
import { colors, fontSizes, spacing } from '../../../theme';

type AuthScreenLayoutProps = PropsWithChildren<{
  title: string;
  subtitle: string;
  footer?: ReactNode;
}>;

export function AuthScreenLayout({ title, subtitle, footer, children }: AuthScreenLayoutProps) {
  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandBlock}>
            <Text style={styles.brand}>SoccerScore</Text>
            <Text style={styles.kicker}>FOOTBALL, AT A GLANCE</Text>
          </View>
          <View style={styles.headingBlock}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
          {children}
          {footer}
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  brandBlock: { gap: spacing.xxs },
  brand: { color: colors.primary, fontSize: fontSizes.heading, fontWeight: '700' },
  kicker: {
    color: colors.textMuted,
    fontSize: fontSizes.caption,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  headingBlock: { gap: spacing.xs },
  title: { color: colors.text, fontSize: fontSizes.title, fontWeight: '700' },
  subtitle: { color: colors.textMuted, fontSize: fontSizes.body, lineHeight: 23 },
});
