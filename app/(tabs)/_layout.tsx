import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { registerForPushNotificationsAsync } from '@/utils/notifications';
import { supabase } from '@/utils/supabase';
import { loadKeys } from '@/utils/nostr';
import { StatusBar } from 'expo-status-bar';

export default function TabsLayout() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const tabBarHeight = Platform.OS === 'ios' ? 88 : 72 + insets.bottom;
  const tabBarPaddingBottom = Platform.OS === 'ios' ? 22 : insets.bottom + 8;

  /** undefined = henüz okunmadı; null = oturum yok */
  const [sessionUserId, setSessionUserId] = useState<string | null | undefined>(undefined);
  /** undefined = keys henüz yüklenmedi */
  const [nostrNpub, setNostrNpub] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSessionUserId(data.session?.user?.id ?? null);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionUserId(session?.user?.id ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (sessionUserId === undefined) return;
    if (!sessionUserId) {
      router.replace('/login');
    }
  }, [sessionUserId, router]);

  useEffect(() => {
    let cancelled = false;
    loadKeys().then((keys) => {
      if (!cancelled) setNostrNpub(keys?.npub ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (sessionUserId === undefined || nostrNpub === undefined) return;
    if (!sessionUserId && !nostrNpub) return;

    let cancelled = false;
    (async () => {
      try {
        const token = await registerForPushNotificationsAsync();
        if (cancelled || !token) return;
        console.log('EXPO PUSH TOKEN:', token);

        const { error } = await supabase.from('push_tokens').upsert(
          { user_id: sessionUserId, npub: nostrNpub, token },
          { onConflict: 'token' }
        );

        if (error) console.error('Token veritabanına kaydedilemedi:', error.message);
        else console.log('Siber-Zırh: Cihaz tokenı başarıyla mühürlendi!');
      } catch (e) {
        console.error('Push token kayıt akışı hatası:', e);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionUserId, nostrNpub]);

  return (
    <>
    <StatusBar style="light" backgroundColor="#000000" translucent={false} />
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#000000',
          borderTopColor: 'rgba(0, 229, 255, 0.15)',
          borderTopWidth: 1,
          height: tabBarHeight,
          paddingBottom: tabBarPaddingBottom,
          paddingTop: 4,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: '#00E5FF',
        tabBarInactiveTintColor: '#8892B0',
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontFamily: 'SpaceGrotesk_600SemiBold',
          fontSize: 9,
          lineHeight: 12,
          letterSpacing: 1.2,
          textTransform: 'uppercase',
          color: '#8892B0',
        },
        tabBarBackground: () => (
          <View
            style={{
              flex: 1,
              backgroundColor: '#000000',
              borderTopWidth: 1,
              borderTopColor: 'rgba(0, 229, 255, 0.15)',
            }}
          />
        ),
      }}>
      <Tabs.Screen
        name="dashboard"
        options={{
          tabBarLabel: t('dashboard'),
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: focused ? 'rgba(0, 229, 255, 0.12)' : 'transparent',
              }}>
              <Ionicons
                name={focused ? 'grid' : 'grid-outline'}
                size={size}
                color={color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          tabBarLabel: t('tabLibrary'),
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: focused ? 'rgba(0, 229, 255, 0.12)' : 'transparent',
              }}>
              <Ionicons
                name={focused ? 'book' : 'book-outline'}
                size={size}
                color={color}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          tabBarLabel: t('tabWallet'),
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? 'rgba(255, 215, 0, 0.12)' : 'transparent' }}>
              <Ionicons name={focused ? 'wallet' : 'wallet-outline'} size={size} color={focused ? '#FFD700' : color} />
            </View>
          ),
          tabBarActiveTintColor: '#FFD700',
        }}
      />
      <Tabs.Screen
        name="market"
        options={{
          tabBarLabel: t('tabMarket'),
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: focused ? 'rgba(0, 255, 157, 0.10)' : 'transparent',
              }}>
              <Ionicons
                name={focused ? 'storefront' : 'storefront-outline'}
                size={size}
                color={focused ? '#00FF9D' : color}
              />
            </View>
          ),
          tabBarActiveTintColor: '#00FF9D',
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          tabBarLabel: t('tabMessages'),
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: focused ? 'rgba(168, 85, 247, 0.12)' : 'transparent',
              }}>
              <Ionicons
                name={focused ? 'chatbubbles' : 'chatbubbles-outline'}
                size={size}
                color={focused ? '#A855F7' : color}
              />
            </View>
          ),
          tabBarActiveTintColor: '#A855F7',
        }}
      />
    </Tabs>
    </>
  );
}
