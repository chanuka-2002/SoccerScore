import { zodResolver } from '@hookform/resolvers/zod';
import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRef, useState } from 'react';

import { AuthScreenLayout } from '../components/AuthScreenLayout';
import { AuthSubmitButton } from '../components/AuthSubmitButton';
import { AuthTextField } from '../components/AuthTextField';
import { useAppDispatch } from '../../../app/hooks';
import { setRegistrationNotice } from '../authSlice';
import { registrationSchema, type RegistrationFormValues } from '../schemas/authSchemas';
import { discardAuthRequest, stageRegistrationRequest } from '../services/pendingAuthRequests';
import { useRegisterMutation } from '../../../services/authApi';
import type { AuthStackParamList } from '../../../navigation/types';
import { colors, fontSizes, radii, spacing } from '../../../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;
const DEMO_AUTH_DOCS = 'https://dummyjson.com/docs/auth';

function registrationErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    if (typeof error.status === 'number') {
      return 'Registration could not be completed. Check your details and try again.';
    }
  }
  return 'Could not reach the registration service. Check your connection and try again.';
}

export function RegisterScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const [register, { isLoading }] = useRegisterMutation();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const submitLock = useRef(false);
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async ({
    confirmPassword: _confirmPassword,
    ...body
  }: RegistrationFormValues) => {
    if (submitLock.current) return;
    submitLock.current = true;
    setRequestError(null);
    const requestId = stageRegistrationRequest(body);
    try {
      await register({ requestId }).unwrap();
      reset();
      dispatch(
        setRegistrationNotice(
          'Registration was simulated successfully, but DummyJSON does not save new accounts. Sign in using a published demo account.',
        ),
      );
      navigation.navigate('Login');
    } catch (error) {
      setRequestError(registrationErrorMessage(error));
    } finally {
      discardAuthRequest(requestId);
      submitLock.current = false;
    }
  };

  return (
    <AuthScreenLayout
      title="Create an account"
      subtitle="Registration is a demonstration only; it does not create a persistent login account."
    >
      <View style={styles.form}>
        <View style={styles.simulationNote}>
          <Text style={styles.simulationText}>
            After registering, use a username and password from the published DummyJSON demo
            accounts to sign in. New registration details cannot be used to log in.
          </Text>
          <Pressable
            accessibilityRole="link"
            onPress={() => void Linking.openURL(DEMO_AUTH_DOCS)}
            style={styles.link}
          >
            <Text style={styles.linkText}>View verified demo-account instructions</Text>
          </Pressable>
        </View>

        {requestError ? (
          <View accessibilityRole="alert" style={styles.errorBox}>
            <Text style={styles.errorText}>{requestError}</Text>
          </View>
        ) : null}

        <Controller
          control={control}
          name="firstName"
          render={({ field }) => (
            <AuthTextField
              autoCapitalize="words"
              autoComplete="given-name"
              error={errors.firstName?.message}
              label="First name"
              onBlur={field.onBlur}
              onChangeText={(value) => {
                setRequestError(null);
                field.onChange(value);
              }}
              placeholder="Enter your first name"
              textContentType="givenName"
              value={field.value}
            />
          )}
        />
        <Controller
          control={control}
          name="lastName"
          render={({ field }) => (
            <AuthTextField
              autoCapitalize="words"
              autoComplete="family-name"
              error={errors.lastName?.message}
              label="Last name"
              onBlur={field.onBlur}
              onChangeText={(value) => {
                setRequestError(null);
                field.onChange(value);
              }}
              placeholder="Enter your last name"
              textContentType="familyName"
              value={field.value}
            />
          )}
        />
        <Controller
          control={control}
          name="username"
          render={({ field }) => (
            <AuthTextField
              autoCapitalize="none"
              autoComplete="username-new"
              error={errors.username?.message}
              label="Username"
              onBlur={field.onBlur}
              onChangeText={(value) => {
                setRequestError(null);
                field.onChange(value);
              }}
              placeholder="Choose a username"
              textContentType="username"
              value={field.value}
            />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <AuthTextField
              autoCapitalize="none"
              autoComplete="email"
              error={errors.email?.message}
              keyboardType="email-address"
              label="Email"
              onBlur={field.onBlur}
              onChangeText={(value) => {
                setRequestError(null);
                field.onChange(value);
              }}
              placeholder="you@example.com"
              textContentType="emailAddress"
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
              autoComplete="new-password"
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
              placeholder="At least 8 characters"
              secureTextEntry={!passwordVisible}
              textContentType="newPassword"
              value={field.value}
            />
          )}
        />
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field }) => (
            <AuthTextField
              autoCapitalize="none"
              autoComplete="new-password"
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
              error={errors.confirmPassword?.message}
              label="Confirm password"
              onBlur={field.onBlur}
              onChangeText={(value) => {
                setRequestError(null);
                field.onChange(value);
              }}
              placeholder="Re-enter your password"
              secureTextEntry={!passwordVisible}
              textContentType="newPassword"
              value={field.value}
            />
          )}
        />

        <AuthSubmitButton
          disabled={isLoading}
          label="Register"
          onPress={() => void handleSubmit(onSubmit)()}
        />
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Pressable
            accessibilityRole="button"
            disabled={isLoading}
            onPress={() => navigation.navigate('Login')}
            style={styles.link}
          >
            <Text style={styles.linkText}>Back to login</Text>
          </Pressable>
        </View>
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  simulationNote: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radii.medium,
    backgroundColor: colors.surfaceSubtle,
  },
  simulationText: { color: colors.textMuted, fontSize: fontSizes.bodySmall, lineHeight: 20 },
  errorBox: {
    padding: spacing.md,
    borderRadius: radii.medium,
    backgroundColor: colors.errorSurface,
  },
  errorText: { color: colors.error, fontSize: fontSizes.bodySmall, lineHeight: 20 },
  visibilityButton: {
    minWidth: spacing.xxl + spacing.md,
    minHeight: spacing.xxl + spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
  footerText: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
  link: { alignSelf: 'flex-start', paddingVertical: spacing.xxs },
  linkText: { color: colors.primary, fontSize: fontSizes.bodySmall, fontWeight: '700' },
});
