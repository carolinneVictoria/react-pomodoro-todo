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
      iconColor: "#881337",
    },
  },
};

export default config;
