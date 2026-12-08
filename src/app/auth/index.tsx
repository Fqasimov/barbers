import { router } from 'expo-router';
import { ChevronRight, Scissors, Store, UserRound } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { authApi } from '@/auth';
import { RememberedCard } from '@/components/auth/RememberedCard';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { Wordmark } from '@/components/ui/Wordmark';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { gutter, radius } from '@/theme/tokens';

/**
 * The first screen: who is this? A client (book, or just look around) or a salon / master (the panel).
 * The last account on this device is offered first as one tap.
 */
export default function Welcome() {
  const { c } = useTheme();
  const i18n = useI18n();
  const insets = useSafeAreaInsets();

  const choice = (icon: typeof Store, title: string, body: string, onPress: () => void) => {
    const Icon = icon;
    return (
      <PressableScale
        onPress={onPress}
        scaleTo={0.985}
        accessibilityLabel={title}
        style={[styles.choice, { backgroundColor: c.surface, borderColor: c.line }]}
      >
        <View style={[styles.icon, { backgroundColor: c.sunken }]}>
          <Icon size={22} color={c.ink} strokeWidth={1.9} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text variant="headline">{title}</Text>
          <Text variant="caption" tone="soft">
            {body}
          </Text>
        </View>
        <ChevronRight size={20} color={c.inkMuted} />
      </PressableScale>
    );
  };

  return (
    <ScrollView
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 24 }]}
      showsVerticalScrollIndicator={false}
    >
      <Wordmark size={34} />
      <RememberedCard />
      <View style={styles.hero}>
        <Text variant="largeTitle" accessibilityRole="header" style={styles.title}>
          {i18n.t('whoTitle')}
        </Text>
        <Text variant="body" tone="soft">
          {i18n.t('whoBody')}
        </Text>
      </View>
      <View style={styles.choices}>
        {choice(UserRound, i18n.t('whoCustomer'), i18n.t('whoCustomerBody'), () => router.push('/auth/customer'))}
        {choice(Scissors, i18n.t('whoBusiness'), i18n.t('whoBusinessBody'), () => router.push('/auth/business'))}
      </View>
      {authApi.kind === 'demo' ? (
        <Text variant="caption" tone="muted" align="center">
          {i18n.t('demoBackendNote')}
        </Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: gutter, gap: 18, flexGrow: 1 },
  hero: { gap: 10, marginTop: 18, marginBottom: 4 },
  title: { fontSize: 34, lineHeight: 40 },
  choices: { gap: 12 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  icon: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
});
