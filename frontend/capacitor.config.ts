import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  // TROCAR antes de publicar: o appId não pode mudar depois que o app está na Play Store.
  appId: "br.com.seudominio.pomodoro",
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
