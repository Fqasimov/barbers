import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { authApi } from '@/auth';
import { useSession } from '@/auth/useSession';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Admin "Open salon panel" lands here with a one-time code in the URL fragment. The code is
 * removed from the address bar at once, traded for the owner's session, and the panel opens.
 * Not remembered on this device ("Continue as …" stays the admin's own).
 */
export default function Handoff() {
  const { c } = useTheme();
  const setSession = useSession((s) => s.setSession);
  // The code is read once, on the first render; the address bar is cleaned right after.
  const [code] = useState(() =>
    Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '') : '',
  );
  const [failed, setFailed] = useState(code.length !== 64);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.history.replaceState(null, '', window.location.pathname);
    }
    if (code.length !== 64) return;
    authApi
      .handoff(code)
      .then((session) => {
        setSession(session);
        router.replace('/business');
      })
      .catch(() => setFailed(true));
  }, [code, setSession]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, backgroundColor: c.bg }}>
      {failed ? (
        <>
          <Text variant="title">Link expired</Text>
          <Text variant="body" style={{ textAlign: 'center' }}>
            Open the salon panel from admin again. Each link works once, for 2 minutes.
          </Text>
          <Button label="OK" onPress={() => router.replace('/panel')} />
        </>
      ) : (
        <ActivityIndicator />
      )}
    </View>
  );
}
