import { Tabs } from 'expo-router';
import { CustomTabBar } from '@/components/ui/custom-tab-bar';
import { OnboardingOverlay } from '@/components/onboarding-overlay';

export default function TabLayout() {
  return (
    <>
      <Tabs
        tabBar={(props) => <CustomTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="insights" />
        <Tabs.Screen name="coach" />
        <Tabs.Screen name="breathe" />
        <Tabs.Screen name="journal" />
        <Tabs.Screen name="partner" />
        <Tabs.Screen name="profile" />
      </Tabs>
      <OnboardingOverlay />
    </>
  );
}
