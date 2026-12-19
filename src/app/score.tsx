import * as Sharing from 'expo-sharing';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { Button } from '@/components/button';
import { Message } from '@/components/message';
import { Screen } from '@/components/screen';
import { ShareCard } from '@/components/share-card';
import { api, type ShareCard as Card } from '@/lib/api';
import { colors, fonts } from '@/theme';

/** End-of-day score: where you rank today, your day total and streak, shareable as an image. */
export default function Score() {
  const [card, setCard] = useState<Card | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const cardRef = useRef<ComponentRef<typeof View>>(null);

  const apply = useCallback((r: Awaited<ReturnType<typeof fetchCard>>) => {
    if (r.card) setCard(r.card);
    setLoadError(r.error);
  }, []);
  const load = useCallback(async () => apply(await fetchCard()), [apply]);
  useEffect(() => {
    let live = true;
    fetchCard().then((r) => live && apply(r));
    return () => {
      live = false;
    };
  }, [apply]);

  const share = async () => {
    setSharing(true);
    setShareError(null);
    try {
      if (Platform.OS === 'web' || !(await Sharing.isAvailableAsync())) {
        setShareError('Sharing isn’t available here. Take a screenshot instead.');
        return;
      }
      const uri = await captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile' });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'Share your Overshot score' });
    } catch (e) {
      console.warn('[overshot] share', e);
      setShareError('Couldn’t share the card. Try again.');
    } finally {
      setSharing(false);
    }
  };

  const done = () => {
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/');
  };

  return (
    <Screen style={{ gap: 18 }}>
      <Text style={styles.title} accessibilityRole="header">
        Your day
      </Text>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
        {card ? (
          <ShareCard ref={cardRef} card={card} />
        ) : loadError ? (
          <View style={{ gap: 12 }}>
            <Message tone="warn">{loadError}</Message>
            <Button label="Try again" variant="secondary" onPress={load} />
          </View>
        ) : (
          <ActivityIndicator color={colors.primary} accessibilityLabel="Loading" />
        )}
      </ScrollView>
      <View style={{ gap: 10 }}>
        <Button label={sharing ? 'Getting it ready…' : 'Share'} onPress={share} disabled={!card || sharing} />
        {shareError ? <Message tone="warn">{shareError}</Message> : null}
        <Button label="Done" variant="secondary" onPress={done} />
      </View>
    </Screen>
  );
}

async function fetchCard(): Promise<{ card: Card | null; error: string | null }> {
  try {
    return { card: await api.getShareCard(), error: null };
  } catch {
    return { card: null, error: 'Couldn’t load your score. Check your connection and try again.' };
  }
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.displayBold, fontSize: 30, letterSpacing: -0.6, color: colors.text, marginTop: 4 },
});
