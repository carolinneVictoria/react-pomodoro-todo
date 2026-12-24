package br.com.devlinne.pomodoro;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.view.WindowManager;
import androidx.core.app.NotificationCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Notificação fixa com contagem regressiva ao vivo enquanto o cronômetro roda.
 * O próprio Android atualiza o relógio (Chronometer), então continua contando com o app fechado.
 */
@CapacitorPlugin(name = "TimerNotification")
public class TimerNotificationPlugin extends Plugin {

    private static final String CHANNEL_ID = "timer_running";
    private static final int NOTIFICATION_ID = 3;

    @PluginMethod
    public void show(PluginCall call) {
        Long endsAt = call.getData().has("endsAt") ? call.getData().optLong("endsAt") : null;
        if (endsAt == null || endsAt <= System.currentTimeMillis()) {
            call.resolve();
            return;
        }
        Context context = getContext();
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager.getNotificationChannel(CHANNEL_ID) == null) {
            NotificationChannel channel = new NotificationChannel(CHANNEL_ID, "Cronômetro em andamento", NotificationManager.IMPORTANCE_LOW);
            channel.setDescription("Mostra a contagem regressiva enquanto o cronômetro roda");
            channel.setShowBadge(false);
            manager.createNotificationChannel(channel);
        }

        Intent open = new Intent(context, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);

        int color = 0xFFCC4552;
        try {
            color = Color.parseColor(call.getString("color", "#cc4552").trim());
        } catch (IllegalArgumentException ignored) {
            // cor inválida: mantém o vermelho padrão do tema
        }

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_notification)
            .setColor(color)
            .setColorized(true)
            .setLargeIcon(BitmapFactory.decodeResource(context.getResources(), R.drawable.ic_app_icon))
            .setContentTitle(call.getString("title", "Tomatinho"))
            .setContentText(call.getString("body", ""))
            .setContentIntent(contentIntent)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setCategory(NotificationCompat.CATEGORY_PROGRESS)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setShowWhen(true)
            .setWhen(endsAt)
            .setUsesChronometer(true)
            .setChronometerCountDown(true)
            // some sozinha ao zerar; o aviso de fim de fase assume
            .setTimeoutAfter(endsAt - System.currentTimeMillis());
        manager.notify(NOTIFICATION_ID, builder.build());
        call.resolve();
    }

    @PluginMethod
    public void keepAwake(PluginCall call) {
        boolean on = call.getBoolean("on", false);
        getActivity().runOnUiThread(() -> {
            if (on) {
                getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } else {
                getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void hide(PluginCall call) {
        NotificationManager manager = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
        manager.cancel(NOTIFICATION_ID);
        call.resolve();
    }

    private static final String PREFS = "timer_alarm";

    @PluginMethod
    public void scheduleAlarm(PluginCall call) {
        long at = call.getData().optLong("at");
        Context context = getContext();
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !alarms.canScheduleExactAlarms()) {
            call.reject("sem permissão de alarme exato");
            return;
        }
        cancelPendingAlarm(context);
        JSArray actions = call.getArray("actions", new JSArray());
        Intent intent = alarmIntent(context, at)
            .putExtra("title", call.getString("title"))
            .putExtra("body", call.getString("body"))
            .putExtra("actions", actions.toString());
        PendingIntent fire = PendingIntent.getBroadcast(context, 0, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        PendingIntent show = PendingIntent.getActivity(context, 0, new Intent(context, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        alarms.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), fire);
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putLong("at", at).apply();
        call.resolve();
    }

    /** Cancela o alarme agendado e silencia o que estiver tocando. */
    @PluginMethod
    public void cancelAlarm(PluginCall call) {
        cancelPendingAlarm(getContext());
        stopRinging();
        call.resolve();
    }

    // um alarme cujo horário já chegou não é cancelado: com início automático, a próxima fase é agendada nesse instante
    private void cancelPendingAlarm(Context context) {
        long at = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getLong("at", 0);
        if (at <= System.currentTimeMillis()) return;
        PendingIntent pending = PendingIntent.getBroadcast(context, 0, alarmIntent(context, at), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_NO_CREATE);
        if (pending != null) ((AlarmManager) context.getSystemService(Context.ALARM_SERVICE)).cancel(pending);
    }

    // o horário no data diferencia um agendamento do outro
    private Intent alarmIntent(Context context, long at) {
        return new Intent(context, TimerAlarmReceiver.class).setData(Uri.parse("alarm://timer/" + at));
    }

    private void stopRinging() {
        ((NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE)).cancel(TimerAlarmReceiver.NOTIFICATION_ID);
    }

    @Override
    public void load() {
        deliverAction(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        deliverAction(intent);
    }

    // abrir o app já silencia o alarme
    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        stopRinging();
    }

    // botão do alarme: fica retido até o JavaScript registrar o ouvinte
    private void deliverAction(Intent intent) {
        if (intent == null || (intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        String actionId = intent.getStringExtra(TimerAlarmReceiver.EXTRA_ACTION);
        if (actionId == null) return;
        intent.removeExtra(TimerAlarmReceiver.EXTRA_ACTION);
        notifyListeners("alarmAction", new JSObject().put("actionId", actionId), true);
    }
}
