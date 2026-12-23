import { Ionicons } from '@expo/vector-icons'
import { Redirect } from 'expo-router'
import { Tabs } from 'expo-router/js-tabs'

import { Spinner } from '@/components/ui/Spinner'
import { Screen } from '@/components/ui/Screen'
import { Colors, Fonts } from '@/constants/theme'
import { useAlerts } from '@/hooks/useAlerts'
import { useAuth } from '@/hooks/useAuth'

import type { ComponentProps, ReactElement } from 'react'
import type { ColorValue } from 'react-native'

type IconName = ComponentProps<typeof Ionicons>['name']

type TabBarIconArgs = {
  focused: boolean
  color: ColorValue
  size: number
}

/**
 * Pembuat ikon tab yang memilih varian outline saat tidak aktif dan
 * varian penuh saat tab sedang dipilih.
 *
 * @param activeName - nama ikon saat tab aktif.
 * @param inactiveName - nama ikon saat tab tidak aktif.
 * @returns fungsi render ikon sesuai kontrak tab bar.
 */
const makeTabIcon = (
  activeName: IconName,
  inactiveName: IconName,
): ((args: TabBarIconArgs) => ReactElement) => {
  const TabIcon = ({ focused, color, size }: TabBarIconArgs): ReactElement => (
    <Ionicons
      name={focused ? activeName : inactiveName}
      size={size}
      color={typeof color === 'string' ? color : Colors.muted}
    />
  )

  return TabIcon
}

const HomeIcon = makeTabIcon('home', 'home-outline')
const AssistantIcon = makeTabIcon('chatbubble-ellipses', 'chatbubble-ellipses-outline')
const AlertsIcon = makeTabIcon('notifications', 'notifications-outline')
const SettingsIcon = makeTabIcon('settings', 'settings-outline')

/**
 * Navigasi tab utama setelah masuk: Beranda, Peringatan, dan Pengaturan.
 * Pengguna yang belum masuk selalu diarahkan ke layar masuk.
 */
const TabsLayout = (): ReactElement => {
  const { status } = useAuth()
  const { active } = useAlerts()

  if (status === 'loading') {
    return (
      <Screen scroll={false}>
        <Spinner label="Memuat sesi..." />
      </Screen>
    )
  }

  if (status !== 'authenticated') return <Redirect href="/sign-in" />

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: Colors.bg },
        tabBarStyle: {
          backgroundColor: Colors.panel,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: Colors.cyan,
        tabBarInactiveTintColor: Colors.mutedSoft,
        tabBarLabelStyle: {
          fontFamily: Fonts.sansMedium,
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Beranda', tabBarIcon: HomeIcon }} />
      <Tabs.Screen
        name="assistant"
        options={{
          title: 'Asisten',
          tabBarIcon: AssistantIcon,
          tabBarAccessibilityLabel: 'Asisten',
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Peringatan',
          tabBarIcon: AlertsIcon,
          tabBarBadge: active.length > 0 ? active.length : undefined,
          tabBarBadgeStyle: {
            backgroundColor: Colors.danger,
            color: Colors.bg,
            fontSize: 10,
            fontWeight: '700',
          },
          tabBarAccessibilityLabel:
            active.length > 0
              ? `Peringatan, ${active.length} peringatan aktif`
              : 'Peringatan',
        }}
      />
      <Tabs.Screen name="settings" options={{ title: 'Pengaturan', tabBarIcon: SettingsIcon }} />
    </Tabs>
  )
}

export default TabsLayout
