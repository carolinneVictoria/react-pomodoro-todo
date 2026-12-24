package br.com.devlinne.pomodoro;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import androidx.core.app.NotificationCompat;
import org.json.JSONArray;
import org.json.JSONObject;

/** Fim de fase como alarme: o som toca em loop até a notificação ser tocada, descartada ou expirar. */
public class TimerAlarmReceiver extends BroadcastReceiver {

    static final String EXTRA_ACTION = "alarmAction";
    static final int NOTIFICATION_ID = 4;
    private static final String CHANNEL_ID = "timer_alarm";
    private static final long MAX_RING_MS = 60_000;

    @Override
    public void onReceive(Context context, Intent intent) {
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager.getNotificationChannel(CHANNEL_ID) == null) manager.createNotificationChannel(channel());

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_notification)
            .setColor(0xFFCC4552)
            .setContentTitle(intent.getStringExtra("title"))
            .setContentText(intent.getStringExtra("body"))
            .setContentIntent(open(context, 10, null))
            .setAutoCancel(true)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setTimeoutAfter(MAX_RING_MS);
        try {
            JSONArray actions = new JSONArray(intent.getStringExtra("actions"));
            for (int i = 0; i < actions.length(); i++) {
                JSONObject action = actions.getJSONObject(i);
                builder.addAction(0, action.getString("title"), open(context, 11 + i, action.getString("id")));
            }
        } catch (Exception ignored) {
            // sem botões: o toque na notificação ainda abre o app
        }

        Notification notification = builder.build();
        notification.flags |= Notification.FLAG_INSISTENT; // repete o som
        manager.notify(NOTIFICATION_ID, notification);
    }

    private static NotificationChannel channel() {
        NotificationChannel channel = new NotificationChannel(CHANNEL_ID, "Alarme do fim do ciclo", NotificationManager.IMPORTANCE_HIGH);
        channel.setDescription("Toca como alarme quando o tempo acaba");
        Uri sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (sound == null) sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        channel.setSound(sound, new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build());
        channel.enableVibration(true);
        channel.setVibrationPattern(new long[] { 0, 500, 500 });
        channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        return channel;
    }

    private static PendingIntent open(Context context, int requestCode, String actionId) {
        Intent intent = new Intent(context, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (actionId != null) intent.putExtra(EXTRA_ACTION, actionId);
        return PendingIntent.getActivity(context, requestCode, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
}
