package io.github.zafinar.babylog;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;

import java.util.HashSet;
import java.util.Set;

/**
 * Keyed alarms. "feed" is the one-shot feeding reminder; "pump0".."pump11" are daily-repeating
 * pumping sessions. Each alarm's details live in SharedPreferences so they survive reboots.
 */
public class ReminderReceiver extends BroadcastReceiver {
    static final String PREFS = "alarms";
    static final String ACTION = "io.github.zafinar.babylog.ALARM";

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, 0);
    }

    static Set<String> keys(Context c) {
        return new HashSet<String>(prefs(c).getStringSet("keys", new HashSet<String>()));
    }

    public static void schedule(Context c, String key, long at, String title, String body, long repeatMs) {
        schedule(c, key, at, title, body, repeatMs, 0);
    }

    /** untilMs > 0 stops a repeating alarm after that moment (e.g. the last day of a medicine course). */
    public static void schedule(Context c, String key, long at, String title, String body, long repeatMs, long untilMs) {
        if (untilMs > 0 && at > untilMs) return;
        Set<String> ks = keys(c);
        ks.add(key);
        prefs(c).edit()
                .putLong(key + ".at", at)
                .putString(key + ".title", title)
                .putString(key + ".body", body)
                .putLong(key + ".rep", repeatMs)
                .putLong(key + ".until", untilMs)
                .putStringSet("keys", ks)
                .apply();
        setAlarm(c, key, at);
    }

    public static void cancel(Context c, String key) {
        Set<String> ks = keys(c);
        ks.remove(key);
        prefs(c).edit()
                .remove(key + ".at").remove(key + ".title").remove(key + ".body").remove(key + ".rep").remove(key + ".until")
                .putStringSet("keys", ks)
                .apply();
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        am.cancel(pending(c, key));
    }

    public static void cancelPrefix(Context c, String prefix) {
        for (String k : keys(c)) {
            if (k.startsWith(prefix)) cancel(c, k);
        }
    }

    static int notifId(String key) {
        if (key.startsWith("pump")) return 2;
        if (key.startsWith("rx")) return 3;
        // To-dos and appointments: one notification each, so several can show at once
        if (key.startsWith("todo:") || key.startsWith("appt:")) return 100 + (key.hashCode() & 0xffff);
        return 1;
    }

    public static void clearShown(Context c, String key) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        nm.cancel(notifId(key));
    }

    static PendingIntent pending(Context c, String key) {
        Intent i = new Intent(c, ReminderReceiver.class);
        i.setAction(ACTION);
        i.setData(Uri.parse("babylog://alarm/" + key));
        i.putExtra("key", key);
        return PendingIntent.getBroadcast(c, 1000 + (key.hashCode() & 0xffff), i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void setAlarm(Context c, String key, long at) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = pending(c, key);
        try {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        }
    }

    /** After reboot or app update: put every pending alarm back, rolling daily ones forward. */
    static void restore(Context c) {
        long now = System.currentTimeMillis();
        SharedPreferences p = prefs(c);
        for (String k : keys(c)) {
            long at = p.getLong(k + ".at", 0);
            long rep = p.getLong(k + ".rep", 0);
            long until = p.getLong(k + ".until", 0);
            if (at <= 0) continue;
            if (at <= now && rep > 0) {
                while (at <= now) at += rep;
                p.edit().putLong(k + ".at", at).apply();
            }
            if (at > now && (until <= 0 || at <= until)) setAlarm(c, k, at);
            else cancel(c, k);
        }
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        String key = intent.getStringExtra("key");
        if (key == null && intent.getData() != null) key = intent.getData().getLastPathSegment();
        if (key == null) return; // stale alarm from an older version
        SharedPreferences p = prefs(c);
        long at = p.getLong(key + ".at", 0);
        if (at == 0) return; // cancelled meanwhile
        String title = p.getString(key + ".title", "Baby Log");
        String body = p.getString(key + ".body", "");
        long rep = p.getLong(key + ".rep", 0);
        long until = p.getLong(key + ".until", 0);
        if (rep > 0) {
            long next = at + rep, now = System.currentTimeMillis();
            while (next <= now) next += rep;
            if (until > 0 && next > until) {
                cancel(c, key);
            } else {
                p.edit().putLong(key + ".at", next).apply();
                setAlarm(c, key, next);
            }
        } else {
            cancel(c, key);
        }
        show(c, key, title, body);
    }

    static void show(Context c, String key, String title, String body) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        boolean pump = key.startsWith("pump");
        boolean med = key.startsWith("rx");
        boolean task = key.startsWith("todo:") || key.startsWith("appt:");
        String channel = task ? "tasks" : med ? "meds" : pump ? "pump" : "feeds";
        String channelName = task ? "To-do and appointment reminders" : med ? "Medicine reminders" : pump ? "Pumping reminders" : "Feeding reminders";
        Notification.Builder b = null;
        if (Build.VERSION.SDK_INT >= 26) {
            try {
                Class<?> chCls = Class.forName("android.app.NotificationChannel");
                Object ch = chCls.getConstructor(String.class, CharSequence.class, int.class)
                        .newInstance(channel, channelName, 4 /* IMPORTANCE_HIGH */);
                NotificationManager.class.getMethod("createNotificationChannel", chCls).invoke(nm, ch);
                b = Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(c, channel);
            } catch (Exception e) {
                b = null;
            }
        }
        if (b == null) {
            b = new Notification.Builder(c);
            b.setPriority(Notification.PRIORITY_HIGH);
            b.setDefaults(Notification.DEFAULT_ALL);
        }
        Intent open = new Intent(c, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(c, 2, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        b.setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setContentIntent(contentIntent)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setColor(task ? 0xFFE08A1E : med ? 0xFF3BA55C : pump ? 0xFF25A89B : 0xFF5B5BD6);
        nm.notify(notifId(key), b.build());
    }
}
