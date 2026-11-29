import { router } from 'expo-router';
import { LogIn, Store } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RememberedCard } from '@/components/auth/RememberedCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { gutter } from '@/theme/tokens';

/** A salon owner's or master's door: register the business, or sign in to the panel. */
export default function BusinessDoor() {
  const { c } = useTheme();
  const i18n = useI18n();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScreenHeader />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Text variant="largeTitle" accessibilityRole="header" style={styles.title}>
            {i18n.t('bizDoorTitle')}
          </Text>
          <Text variant="body" tone="soft">
            {i18n.t('bizDoorBody')}
          </Text>
        </View>
        <RememberedCard role="business" />
        <View style={styles.actions}>
          <Button label={i18n.t('bizDoorRegister')} icon={Store} onPress={() => router.push('/business/register')} />
          <Button
            label={i18n.t('bizDoorSignIn')}
            icon={LogIn}
            variant="secondary"
            onPress={() => router.push('/auth/sign-in')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: gutter, gap: 18, flexGrow: 1 },
  hero: { gap: 10, marginTop: 8, marginBottom: 4 },
  title: { fontSize: 32, lineHeight: 38 },
  actions: { gap: 10 },
});
