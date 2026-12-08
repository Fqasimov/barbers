import { router, useLocalSearchParams } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useExitAuthFlow } from '@/auth/flow';
import { RememberedCard } from '@/components/auth/RememberedCard';
import { SocialButtons } from '@/components/auth/SocialButtons';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useI18n } from '@/i18n';
import type { StringKey } from '@/i18n/strings';
import { useStore } from '@/store/useStore';
import { useTheme } from '@/theme/ThemeProvider';
import { gutter } from '@/theme/tokens';

/**
 * A client's door: sign up or sign in, or look around first. Looking around is view-only:
 * booking, saving, following, comparing and reviews ask for an account (and bring them back here).
 */
export default function CustomerDoor() {
  const { c } = useTheme();
  const i18n = useI18n();
  const insets = useSafeAreaInsets();
  const exit = useExitAuthFlow();
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const browse = () => {
    useStore.getState().setAuthPrompted();
    exit();
  };
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScreenHeader />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Text variant="largeTitle" accessibilityRole="header" style={styles.title}>
            {i18n.t('authWelcomeTitle')}
          </Text>
          <Text variant="body" tone="soft">
            {reason ? i18n.t(reason as StringKey) : i18n.t('authWelcomeBody')}
          </Text>
        </View>
        <RememberedCard role="customer" />
        <View style={styles.actions}>
          <SocialButtons
            divider={
              <View style={styles.orRow}>
                <View style={[styles.rule, { backgroundColor: c.line }]} />
                <Text variant="caption" tone="muted">
                  {i18n.t('or')}
                </Text>
                <View style={[styles.rule, { backgroundColor: c.line }]} />
              </View>
            }
          />
          <Button label={i18n.t('createAccount')} onPress={() => router.push('/auth/register')} />
          <Button
            label={i18n.t('continueEmail')}
            icon={Mail}
            variant="secondary"
            onPress={() => router.push('/auth/sign-in')}
          />
        </View>
        {reason ? null : (
          <View style={{ gap: 6, marginTop: 6 }}>
            <Button label={i18n.t('browseFirst')} variant="ghost" onPress={browse} />
            <Text variant="caption" tone="muted" align="center">
              {i18n.t('browseNote')}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: gutter, gap: 18, flexGrow: 1 },
  hero: { gap: 10, marginTop: 8, marginBottom: 4 },
  title: { fontSize: 32, lineHeight: 38 },
  actions: { gap: 10 },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 4 },
  rule: { flex: 1, height: StyleSheet.hairlineWidth },
});
