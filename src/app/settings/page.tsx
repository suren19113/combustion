'use client'

import { Header } from '@/components/layout/header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PreferencesTab } from '@/components/settings/preferences-tab'
import { ProfileTab } from '@/components/settings/profile-tab'
import { useSettings } from '@/hooks/use-settings'

export default function SettingsPage() {
  const { settings, updateSettings } = useSettings()

  return (
    <div>
      <Header
        title="Settings"
        description="Manage your preferences and profile"
      />

      <Tabs defaultValue="preferences" className="space-y-6">
        <TabsList className="glass-strong rounded-2xl p-1 border-0">
          <TabsTrigger
            value="preferences"
            className="rounded-xl data-[state=active]:bg-white/80 data-[state=active]:shadow-sm px-6"
          >
            Preferences
          </TabsTrigger>
          <TabsTrigger
            value="profile"
            className="rounded-xl data-[state=active]:bg-white/80 data-[state=active]:shadow-sm px-6"
          >
            Profile
          </TabsTrigger>
        </TabsList>

        <TabsContent value="preferences" className="mt-6">
          <PreferencesTab settings={settings} onUpdate={updateSettings} />
        </TabsContent>

        <TabsContent value="profile" className="mt-6">
          <ProfileTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
