import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "br.com.devlinne.pomodoro",
  appName: "Pomodoro To-Do",
  webDir: "dist",
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      backgroundColor: "#fffafb",
    },
    LocalNotifications: {
      smallIcon: "ic_stat_notification",
      iconColor: "#cc4552",
    },
  },
};

export default config;
