import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useObserve } from 'expo-observe';
import { getProfile } from '../lib/db';
import { colors } from '../lib/theme';

export default function Index() {
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const { markInteractive } = useObserve();

  useEffect(() => {
    getProfile().then((profile) => setHasProfile(profile !== null));
  }, []);

  useEffect(() => {
    if (hasProfile !== null) {
      markInteractive();
    }
  }, [hasProfile, markInteractive]);

  if (hasProfile === null) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return <Redirect href={hasProfile ? '/(tabs)' : '/onboarding'} />;
}
