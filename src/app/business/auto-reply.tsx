import { Camera, Copy, MessageCircle } from 'lucide-react-native';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useOwner } from '@/components/business/kit';
import { ScreenHeader } from '@/components/ScreenHeader';
import { toast } from '@/components/Toaster';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useI18n } from '@/i18n';
import { bookingLink } from '@/lib/bookingLink';
import { useTheme } from '@/theme/ThemeProvider';
import { gutter, radius, shadow } from '@/theme/tokens';

/**
 * "WhatsApp və Instagram avto-cavab": a ready welcome text with this salon's own booking link,
 * to paste into WhatsApp Business (Greeting message) and Instagram (Instant reply). Both apps
 * send it by themselves to anyone who writes first; nothing here talks to Meta.
 */
export default function AutoReply() {
  const { c } = useTheme();
  const i18n = useI18n();
  const insets = useSafeAreaInsets();
  const { business } = useOwner();
  const url = business ? bookingLink(business) : null;
  const name = business?.salonName ?? '';
  const link = url ? url.replace(/^https?:\/\//, '') : '';

  const texts = [
    {
      key: 'az',
      label: 'Azərbaycanca',
      body: `Salam! 👋 ${name}-a xoş gəlmisiniz.\nBoş vaxtları görüb dərhal yazıla bilərsiniz, zəng etmədən:\n👉 ${link}\nSualınız varsa, burada yazın, tezliklə cavab verəcəyik.`,
    },
    {
      key: 'ru',
      label: 'Русский',
      body: `Здравствуйте! 👋 Добро пожаловать в ${name}.\nСвободное время и запись онлайн, без звонка:\n👉 ${link}\nЕсли есть вопросы, пишите здесь, мы скоро ответим.`,
    },
    {
      key: 'both',
      label: 'AZ + RU',
      body: `Salam! 👋 ${name}-a xoş gəlmisiniz. Onlayn yazılış, zəng etmədən:\n👉 ${link}\n\nЗдравствуйте! Запись онлайн без звонка: ${link}`,
    },
  ];

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(i18n.t('arCopied'), 'success');
    } catch {
      // Phones: the share sheet has "Copy" and can send it straight to WhatsApp.
      void Share.share({ message: text });
    }
  };

  const card = [styles.card, { backgroundColor: c.surface }, shadow(c, 1)];
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScreenHeader title={i18n.t('arTitle')} />
      <ScrollView contentContainerStyle={{ padding: gutter, paddingBottom: insets.bottom + 32, gap: 16 }}>
        <Text variant="subhead" tone="soft">
          {i18n.t('arBody')}
        </Text>
        {!url ? (
          <Text variant="body" tone="danger">
            {i18n.t('arNoLink')}
          </Text>
        ) : (
          texts.map((t) => (
            <View key={t.key} style={card}>
              <Text variant="captionStrong" tone="soft">
                {t.label}
              </Text>
              <View style={[styles.text, { backgroundColor: c.sunken }]}>
                <Text variant="body" selectable>
                  {t.body}
                </Text>
              </View>
              <Button label={i18n.t('arCopy')} icon={Copy} variant="secondary" size="sm" onPress={() => void copy(t.body)} />
            </View>
          ))
        )}

        <View style={card}>
          <View style={styles.head}>
            <MessageCircle size={18} color={c.ink} strokeWidth={1.9} />
            <Text variant="bodyStrong">WhatsApp Business</Text>
          </View>
          <Text variant="body">{i18n.t('arWhatsappSteps')}</Text>
          <Text variant="caption" tone="soft">
            {i18n.t('arWhatsappNote')}
          </Text>
        </View>

        <View style={card}>
          <View style={styles.head}>
            <Camera size={18} color={c.ink} strokeWidth={1.9} />
            <Text variant="bodyStrong">Instagram</Text>
          </View>
          <Text variant="body">{i18n.t('arInstagramSteps')}</Text>
          <Text variant="caption" tone="soft">
            {i18n.t('arInstagramNote')}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: 16, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { borderRadius: radius.sm, padding: 12 },
});
