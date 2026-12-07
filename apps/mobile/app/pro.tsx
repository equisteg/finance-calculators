import { useEffect, useState } from 'react';
import { Alert, Linking, Text, View } from 'react-native';
import { router } from 'expo-router';
import { PLAN_LABELS, PRO_FEATURES, REPORT_PRICE } from '@finealth/finance-core';
import { usePro } from '@/components/ProProvider';
import { Button, Card, Notice, Screen, TextField, useStyles } from '@/components/ui';
import { loadPrices, type PlayPrice } from '@/lib/billing';
import { config, PLAY } from '@/lib/config';
import { KEY_HINT } from '@/lib/pro';
import { openProLink } from '@/lib/proLinks';

const openLink = (url: string, fallback: string) =>
  openProLink(url, (target) => Linking.openURL(target), () => Alert.alert('Could not open link', fallback));

const timeOf = (s: number) => new Date(s * 1000).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

export default function ProScreen() {
  const { p } = useStyles();
  const pro = usePro();
  const [prices, setPrices] = useState<PlayPrice[] | null>(null);
  const [key, setKey] = useState('');
  useEffect(() => {
    let alive = true;
    loadPrices().then((x) => alive && setPrices(x));
    return () => {
      alive = false;
    };
  }, []);
  const live = prices?.find((x) => x.plan === 'pro_report')?.price;

  if (pro.status.state === 'pro' && pro.status.claims.plan === 'pro_report') {
    return (
      <Screen title="Report unlocked" ad={false} disclaimer={false} testID="screen-pro">
        <Card testID="pro-active">
          <Text style={{ color: p.ok, fontWeight: '700', fontSize: 18 }}>{PLAN_LABELS.pro_report} is open</Text>
          <Text style={{ color: p.fg }} testID="pro-until">Every Pro feature is open until {timeOf(pro.status.claims.exp)}.</Text>
          <Text style={{ color: p.muted, fontSize: 12 }}>
            It ends by itself an hour after it opened, then it is deleted from this phone. No subscription, nothing to cancel, and we keep no payment details.
          </Text>
          <Button title="Open your full report" onPress={() => router.push('/')} testID="open-report" />
        </Card>
        {pro.message ? <Notice tone="ok">{pro.message}</Notice> : null}
      </Screen>
    );
  }

  if (pro.status.state === 'pro') {
    const c = pro.status.claims;
    return (
      <Screen title="You have Pro" ad={false} disclaimer={false} testID="screen-pro">
        <Card testID="pro-active">
          <Text style={{ color: p.ok, fontWeight: '700', fontSize: 18 }}>{PLAN_LABELS[c.plan]} is active</Text>
          <Text style={{ color: p.muted }}>
            {pro.status.src !== 'play' ? 'Bought on the Finealth website.' : c.plan === 'pro_lifetime'
              ? 'Bought on Google Play as a one-time purchase. There is no subscription to cancel.'
              : 'Bought on Google Play. Manage or cancel it in Google Play → Payments & subscriptions.'}
          </Text>
          <Text style={{ color: p.muted, fontSize: 12 }}>The app re-checks your purchase every few days; it keeps working offline in between.</Text>
          {pro.status.src === 'play' && c.plan !== 'pro_lifetime' ? (
            <Button title="Manage subscription" kind="secondary" onPress={() => openLink(`https://play.google.com/store/account/subscriptions?sku=${PLAY.subscriptionId}&package=com.tezech.finealth`, 'Open Google Play, then go to Payments & subscriptions → Subscriptions.')} />
          ) : null}
          {/* A Play purchase belongs to the Google account and comes back by itself (purchase sync), so "remove" would not stick. */}
          {pro.status.src === 'play' ? (
            <Text style={{ color: p.muted, fontSize: 12 }}>Pro follows the Google account signed in to Google Play on this phone.</Text>
          ) : (
            <Button title="Remove Pro from this phone" kind="danger" onPress={pro.remove} testID="pro-remove" />
          )}
        </Card>
        {pro.message ? <Notice tone="ok">{pro.message}</Notice> : null}
      </Screen>
    );
  }

  return (
    <Screen title="Finealth Pro" intro="Every calculator and the health score stay free. Pay per report: one payment opens the full plan built on your numbers for an hour." ad={false} disclaimer={false} testID="screen-pro">
      {pro.message ? <Notice testID="pro-message">{pro.message}</Notice> : null}
      {pro.status.state === 'free' && pro.status.unconfirmed ? <Notice>Couldn’t confirm Pro. We’ll retry when you are online.</Notice> : null}
      <Card title="What you get">
        {PRO_FEATURES.map((f) => (
          <View key={f.id} style={{ gap: 2 }}>
            <Text style={{ color: p.fg, fontWeight: '700' }}>✓ {f.title}</Text>
            <Text style={{ color: p.muted, fontSize: 13 }}>{f.detail}</Text>
          </View>
        ))}
      </Card>
      <Card testID="plan-pro_report" highlight>
        <Text style={{ color: p.fg, fontWeight: '700', fontSize: 17 }}>{REPORT_PRICE.label}</Text>
        {/* Only Google Play's own price is shown next to the buy button (Play payments policy: prices must match the Play sheet). */}
        <Text style={{ color: p.fg, fontSize: 24, fontWeight: '800' }} testID="price-pro_report">{live ?? (prices === null ? 'Price from Google Play…' : 'Not available')}</Text>
        <Text style={{ color: p.muted }}>One payment · every Pro feature for 1 hour from when it opens</Text>
        <Text style={{ color: p.muted, fontSize: 12 }}>
          Pay only when you need the full report. No subscription, nothing renews. An unlock bought here works on this phone only and cannot be restored after reinstalling.
        </Text>
        {pro.available ? <Button title="Unlock my report" onPress={() => pro.buy('pro_report')} busy={pro.busy} disabled={!live} testID="buy-pro_report" /> : null}
      </Card>
      {prices !== null && !live ? (
        <Notice testID="play-unavailable">The report unlock is not available on Google Play on this device right now. Please try again later.</Notice>
      ) : null}
      <Text style={{ color: p.muted, fontSize: 12, lineHeight: 18 }}>
        Payment is handled by Google Play. Each unlock is a one-time payment; nothing renews. By buying you agree to the{' '}
        <Text accessibilityRole="link" style={{ color: p.accent, textDecorationLine: 'underline' }} onPress={() => openLink(`${config.siteUrl}/terms/`, `To read the Terms, open ${config.siteUrl}/terms/ in your browser.`)}>
          Terms
        </Text>{' '}
        and{' '}
        <Text accessibilityRole="link" style={{ color: p.accent, textDecorationLine: 'underline' }} onPress={() => openLink(`${config.siteUrl}/refund/`, `To read the Refund policy, open ${config.siteUrl}/refund/ in your browser.`)}>
          Refund policy
        </Text>
        , and that Finealth gives estimates, not financial advice.
      </Text>

      {!pro.available ? <Notice testID="pro-unavailable">Pro cannot be bought or activated in this build. Nothing will be charged.</Notice> : null}
      {pro.available ? (
      <Card title="Already paid?">
        <Button title="Restore Google Play purchase" kind="secondary" onPress={pro.restore} busy={pro.busy} testID="restore-play" />
        <TextField label="Have a payment ID?" value={key} onChange={setKey} hint={KEY_HINT} testID="licence-key" maxLength={60} />
        <Button title="Activate payment ID" kind="secondary" onPress={() => pro.activateKey(key)} busy={pro.busy} disabled={!key.trim()} testID="activate-key" />
      </Card>
      ) : null}
    </Screen>
  );
}
