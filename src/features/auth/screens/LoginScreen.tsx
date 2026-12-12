import { zodResolver } from '@hookform/resolvers/zod';
import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRef, useState } from 'react';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AuthScreenLayout } from '../components/AuthScreenLayout';
import { AuthSubmitButton } from '../components/AuthSubmitButton';
import { AuthTextField } from '../components/AuthTextField';
import { clearRegistrationNotice, setAuthenticated } from '../authSlice';
import { selectRegistrationNotice } from '../selectors';
import { loginSchema, type LoginFormValues } from '../schemas/authSchemas';
import { discardAuthRequest, stageLoginRequest } from '../services/pendingAuthRequests';
import { useLoginMutation } from '../../../services/authApi';
import type { AuthStackParamList } from '../../../navigation/types';
import { colors, fontSizes, radii, spacing } from '../../../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const DEMO_AUTH_DOCS = 'https://dummyjson.com/docs/auth';

function loginErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    if (error.status === 400 || error.status === 401 || error.status === 403) {
      return 'Those credentials were not accepted. Check the username and password and try again.';
    }
  }
  return 'Could not reach the authentication service. Check your connection and try again.';
}

export function LoginScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const registrationNotice = useAppSelector(selectRegistrationNotice);
  const [login, { isLoading }] = useLoginMutation();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const submitLock = useRef(false);
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = async ({ username, password }: LoginFormValues) => {
    if (submitLock.current) return;
    submitLock.current = true;
    setRequestError(null);
    const requestId = stageLoginRequest({ username, password });
    try {
      const user = await login({ requestId }).unwrap();
      reset();
      dispatch(setAuthenticated(user));
    } catch (error) {
      setRequestError(loginErrorMessage(error));
    } finally {
      discardAuthRequest(requestId);
      submitLock.current = false;
    }
  };

  return (
    <AuthScreenLayout
      title="Welcome back"
      subtitle="Sign in to continue to your SoccerScore account."
    >
      <View style={styles.form}>
        {registrationNotice ? (
          <View accessibilityRole="alert" style={styles.notice}>
            <Text style={styles.noticeText}>{registrationNotice}</Text>
          </View>
        ) : null}
        {requestError ? (
          <View accessibilityRole="alert" style={styles.errorBox}>
            <Text style={styles.errorText}>{requestError}</Text>
          </View>
        ) : null}

        <Controller
          control={control}
          name="username"
          render={({ field }) => (
            <AuthTextField
              autoCapitalize="none"
              autoComplete="username"
              error={errors.username?.message}
              label="Username"
              onBlur={field.onBlur}
              onChangeText={(value) => {
                setRequestError(null);
                field.onChange(value);
              }}
              placeholder="Enter your username"
              textContentType="username"
              value={field.value}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <AuthTextField
              autoCapitalize="none"
              autoComplete="current-password"
              accessory={
                <Pressable
                  accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
                  accessibilityRole="button"
                  hitSlop={spacing.xs}
                  onPress={() => setPasswordVisible((visible) => !visible)}
                  style={styles.visibilityButton}
                >
                  <Feather
                    color={colors.textMuted}
                    name={passwordVisible ? 'eye-off' : 'eye'}
                    size={fontSizes.subtitle}
                  />
                </Pressable>
              }
              error={errors.password?.message}
              label="Password"
              onBlur={field.onBlur}
              onChangeText={(value) => {
                setRequestError(null);
                field.onChange(value);
              }}
              placeholder="Enter your password"
              secureTextEntry={!passwordVisible}
              textContentType="password"
              value={field.value}
            />
          )}
        />

        <AuthSubmitButton
          disabled={isLoading}
          label="Log in"
          onPress={() => void handleSubmit(onSubmit)()}
        />

        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>Demo account</Text>
          <Text style={styles.demoText}>
            DummyJSON uses published demo accounts. Use a username and password from its
            authentication documentation; registrations in this app do not create login accounts.
          </Text>
          <Pressable
            accessibilityRole="link"
            onPress={() => void Linking.openURL(DEMO_AUTH_DOCS)}
            style={styles.link}
          >
            <Text style={styles.linkText}>View DummyJSON authentication documentation</Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>New to SoccerScore?</Text>
          <Pressable
            accessibilityRole="button"
            disabled={isLoading}
            onPress={() => navigation.navigate('Register')}
            style={styles.link}
          >
            <Text style={styles.linkText}>Create an account</Text>
          </Pressable>
        </View>
        {registrationNotice ? (
          <Pressable onPress={() => dispatch(clearRegistrationNotice())} style={styles.dismiss}>
            <Text style={styles.dismissText}>Dismiss message</Text>
          </Pressable>
        ) : null}
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  visibilityButton: {
    minWidth: spacing.xxl + spacing.md,
    minHeight: spacing.xxl + spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    padding: spacing.md,
    borderRadius: radii.medium,
    backgroundColor: colors.errorSurface,
  },
  errorText: { color: colors.error, fontSize: fontSizes.bodySmall, lineHeight: 20 },
  notice: {
    padding: spacing.md,
    borderRadius: radii.medium,
    backgroundColor: colors.surfaceSubtle,
  },
  noticeText: { color: colors.text, fontSize: fontSizes.bodySmall, lineHeight: 20 },
  demoBox: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radii.medium,
    backgroundColor: colors.surfaceSubtle,
  },
  demoTitle: { color: colors.text, fontSize: fontSizes.body, fontWeight: '700' },
  demoText: { color: colors.textMuted, fontSize: fontSizes.bodySmall, lineHeight: 20 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
  footerText: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
  link: { alignSelf: 'flex-start', paddingVertical: spacing.xxs },
  linkText: { color: colors.primary, fontSize: fontSizes.bodySmall, fontWeight: '700' },
  dismiss: { alignSelf: 'flex-end' },
  dismissText: { color: colors.textMuted, fontSize: fontSizes.caption },
});
