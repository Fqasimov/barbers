import { LogIn, X } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { authErrorKey, useFinishSignIn } from '@/auth/flow';
import { continueAsRemembered, forgetRemembered, useRemembered } from '@/auth/remembered';
import { toast } from '@/components/Toaster';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';

/**
 * "Continue as Leyla": the last account on this device, one tap, no password or code.
 * `role` limits it to customers or salons (the customer screen doesn't offer a salon account).
 */
export function RememberedCard({ role }: { role?: 'customer' | 'business' }) {
  const { c } = useTheme();
  const i18n = useI18n();
  const finish = useFinishSignIn();
  const account = useRemembered((s) => s.account);
  const [busy, setBusy] = useState(false);
  if (!account || (role && account.role !== role)) return null;

  const go = async () => {
    setBusy(true);
    try {
      finish(await continueAsRemembered(), { remembered: true });
    } catch (e) {
      const key = authErrorKey(e);
      toast(i18n.t(key === 'errNetwork' ? key : 'rememberedExpired'), 'info');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.line }]}>
      <View style={styles.row}>
        <Avatar name={account.name} size={44} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="caption" tone="soft">
            {i18n.t(account.role === 'business' ? 'rememberedSalon' : 'rememberedCustomer')}
          </Text>
          <Text variant="headline" numberOfLines={1}>
            {account.name}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {account.email}
          </Text>
        </View>
        <PressableScale
          onPress={forgetRemembered}
          accessibilityLabel={i18n.t('rememberedForget')}
          style={[styles.forget, { backgroundColor: c.sunken }]}
        >
          <X size={16} color={c.inkSoft} strokeWidth={2} />
        </PressableScale>
      </View>
      <Button
        label={i18n.t('rememberedContinue', { name: account.name.split(' ')[0] })}
        icon={LogIn}
        loading={busy}
        onPress={go}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  forget: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
