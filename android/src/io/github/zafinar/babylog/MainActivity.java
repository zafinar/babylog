package io.github.zafinar.babylog;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

public class MainActivity extends Activity {
    static final int REQ_EXPORT = 11;
    static final int REQ_IMPORT = 12;
    static final int REQ_NOTIF = 13;

    WebView web;
    String pendingExport;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        boolean night = isNightMode();
        int bg = night ? 0xFF0F1115 : 0xFFF6F5F2;
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        w.setStatusBarColor(bg);
        w.setNavigationBarColor(bg);
        applyIconFlags(!night);

        web = new WebView(this);
        web.setBackgroundColor(bg);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("tel:") || url.startsWith("mailto:")) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                    } catch (ActivityNotFoundException ignored) {
                    }
                    return true;
                }
                return false;
            }
        });
        web.addJavascriptInterface(new Bridge(), "Android");
        setContentView(web);
        web.loadUrl("file:///android_asset/www/index.html");
    }

    boolean isNightMode() {
        int mode = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return mode == Configuration.UI_MODE_NIGHT_YES;
    }

    void applyIconFlags(boolean darkIcons) {
        View d = getWindow().getDecorView();
        int f = d.getSystemUiVisibility();
        if (darkIcons) {
            f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= 26) f |= 16; // SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
        } else {
            f &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= 26) f &= ~16;
        }
        d.setSystemUiVisibility(f);
    }

    void js(final String code) {
        runOnUiThread(new Runnable() {
            public void run() {
                if (web != null) web.evaluateJavascript(code, null);
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) {
            web.onResume();
            js("window.onAppResume&&window.onAppResume()");
        }
    }

    @Override
    protected void onPause() {
        if (web != null) {
            web.evaluateJavascript("window.onAppPause&&window.onAppPause()", null);
            web.onPause();
        }
        super.onPause();
    }

    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        js("window.onSystemTheme&&window.onSystemTheme(" + isNightMode() + ")");
    }

    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript("(window.appBack&&window.appBack())?'1':'0'", new ValueCallback<String>() {
            public void onReceiveValue(String v) {
                if (v == null || !v.contains("1")) MainActivity.super.onBackPressed();
            }
        });
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        Uri uri = (res == RESULT_OK && data != null) ? data.getData() : null;
        if (req == REQ_EXPORT) {
            boolean ok = false;
            if (uri != null && pendingExport != null) {
                OutputStream out = null;
                try {
                    try {
                        out = getContentResolver().openOutputStream(uri, "wt");
                    } catch (Exception e) {
                        out = getContentResolver().openOutputStream(uri, "w");
                    }
                    out.write(pendingExport.getBytes("UTF-8"));
                    out.flush();
                    ok = true;
                } catch (Exception e) {
                    ok = false;
                } finally {
                    try {
                        if (out != null) out.close();
                    } catch (Exception ignored) {
                    }
                }
            }
            pendingExport = null;
            js("window.onExportDone&&window.onExportDone(" + ok + ")");
        } else if (req == REQ_IMPORT) {
            if (uri == null) {
                js("window.onImportData&&window.onImportData(null)");
                return;
            }
            try {
                InputStream in = getContentResolver().openInputStream(uri);
                String text = readAll(in);
                js("window.onImportData&&window.onImportData(" + JSONObject.quote(text) + ")");
            } catch (Exception e) {
                js("window.onImportData&&window.onImportData('')");
            }
        }
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] results) {
        if (req == REQ_NOTIF) {
            boolean granted = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
            js("window.onNotifPermission&&window.onNotifPermission(" + granted + ")");
        }
    }

    static String readAll(InputStream in) throws Exception {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        try {
            while ((n = in.read(buf)) > 0) bos.write(buf, 0, n);
        } finally {
            in.close();
        }
        return bos.toString("UTF-8");
    }

    /** Follows redirects by hand: Apps Script answers a POST with a 302 to the result page, fetched with GET. */
    static String[] request(String url, String body) throws Exception {
        String method = body != null ? "POST" : "GET";
        for (int hop = 0; hop < 6; hop++) {
            URL u = new URL(url);
            if (!"https".equalsIgnoreCase(u.getProtocol())) throw new Exception("Only https links are allowed");
            HttpURLConnection con = (HttpURLConnection) u.openConnection();
            try {
                con.setInstanceFollowRedirects(false);
                con.setConnectTimeout(15000);
                con.setReadTimeout(45000);
                con.setRequestMethod(method);
                if ("POST".equals(method)) {
                    byte[] b = body.getBytes("UTF-8");
                    con.setDoOutput(true);
                    con.setRequestProperty("Content-Type", "text/plain;charset=utf-8");
                    con.setFixedLengthStreamingMode(b.length);
                    OutputStream os = con.getOutputStream();
                    os.write(b);
                    os.close();
                }
                int code = con.getResponseCode();
                if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                    String loc = con.getHeaderField("Location");
                    if (loc == null) throw new Exception("Redirect without a location");
                    url = new URL(u, loc).toString();
                    if (code != 307 && code != 308) method = "GET";
                    continue;
                }
                InputStream in = code >= 400 ? con.getErrorStream() : con.getInputStream();
                String text = in != null ? readAll(in) : "";
                return new String[]{String.valueOf(code), text};
            } finally {
                con.disconnect();
            }
        }
        throw new Exception("Too many redirects");
    }

    File dataFile() {
        return new File(getFilesDir(), "data.json");
    }

    File prevFile() {
        return new File(getFilesDir(), "data.prev.json");
    }

    class Bridge {
        @JavascriptInterface
        public String load() {
            try {
                File f = dataFile();
                if (!f.exists()) f = prevFile();
                if (!f.exists()) return "";
                return readAll(new FileInputStream(f));
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public boolean save(String json) {
            synchronized (MainActivity.this) {
                try {
                    File tmp = new File(getFilesDir(), "data.tmp");
                    FileOutputStream out = new FileOutputStream(tmp);
                    out.write(json.getBytes("UTF-8"));
                    out.getFD().sync();
                    out.close();
                    File cur = dataFile();
                    File prev = prevFile();
                    if (cur.exists()) {
                        prev.delete();
                        cur.renameTo(prev);
                    }
                    return tmp.renameTo(cur);
                } catch (Exception e) {
                    return false;
                }
            }
        }

        @JavascriptInterface
        public void exportFile(final String json, final String name) {
            runOnUiThread(new Runnable() {
                public void run() {
                    pendingExport = json;
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("application/json");
                    i.putExtra(Intent.EXTRA_TITLE, name);
                    try {
                        startActivityForResult(i, REQ_EXPORT);
                    } catch (ActivityNotFoundException e) {
                        pendingExport = null;
                        js("window.onExportDone&&window.onExportDone(false)");
                    }
                }
            });
        }

        @JavascriptInterface
        public void importFile() {
            runOnUiThread(new Runnable() {
                public void run() {
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    try {
                        startActivityForResult(i, REQ_IMPORT);
                    } catch (ActivityNotFoundException e) {
                        js("window.onImportData&&window.onImportData('')");
                    }
                }
            });
        }

        @JavascriptInterface
        public void copyText(final String text) {
            runOnUiThread(new Runnable() {
                public void run() {
                    ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("Baby Log", text));
                }
            });
        }

        @JavascriptInterface
        public void share(final String text, final String subject) {
            runOnUiThread(new Runnable() {
                public void run() {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_TEXT, text);
                    i.putExtra(Intent.EXTRA_SUBJECT, subject);
                    startActivity(Intent.createChooser(i, "Share"));
                }
            });
        }

        @JavascriptInterface
        public boolean isNight() {
            return isNightMode();
        }

        @JavascriptInterface
        public void setBars(final String color, final boolean darkIcons) {
            runOnUiThread(new Runnable() {
                public void run() {
                    try {
                        int c = Color.parseColor(color);
                        Window w = getWindow();
                        w.setStatusBarColor(c);
                        w.setNavigationBarColor(c);
                        web.setBackgroundColor(c);
                        applyIconFlags(darkIcons);
                    } catch (Exception ignored) {
                    }
                }
            });
        }

        @JavascriptInterface
        public void haptic() {
            runOnUiThread(new Runnable() {
                public void run() {
                    web.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);
                }
            });
        }

        @JavascriptInterface
        public boolean canNotify() {
            if (Build.VERSION.SDK_INT >= 33) {
                return checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED;
            }
            return true;
        }

        @JavascriptInterface
        public void requestNotify() {
            if (Build.VERSION.SDK_INT >= 33) {
                runOnUiThread(new Runnable() {
                    public void run() {
                        requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, REQ_NOTIF);
                    }
                });
            } else {
                js("window.onNotifPermission&&window.onNotifPermission(true)");
            }
        }

        @JavascriptInterface
        public void schedule(double atMs, String title, String body) {
            ReminderReceiver.clearShown(MainActivity.this, "feed");
            ReminderReceiver.schedule(MainActivity.this, "feed", (long) atMs, title, body, 0);
        }

        @JavascriptInterface
        public void cancelReminder() {
            ReminderReceiver.cancel(MainActivity.this, "feed");
            ReminderReceiver.clearShown(MainActivity.this, "feed");
        }

        @JavascriptInterface
        public void scheduleAlarm(String key, double atMs, String title, String body, double repeatMs) {
            ReminderReceiver.schedule(MainActivity.this, key, (long) atMs, title, body, (long) repeatMs);
        }

        @JavascriptInterface
        public void scheduleAlarm2(String key, double atMs, String title, String body, double repeatMs, double untilMs) {
            ReminderReceiver.schedule(MainActivity.this, key, (long) atMs, title, body, (long) repeatMs, (long) untilMs);
        }

        @JavascriptInterface
        public void cancelAlarms(String prefix) {
            ReminderReceiver.cancelPrefix(MainActivity.this, prefix);
        }

        @JavascriptInterface
        public void clearNotification(String key) {
            ReminderReceiver.clearShown(MainActivity.this, key);
        }

        /** HTTPS POST (or GET when body is null) off the UI thread; result goes to window.__httpCb. */
        @JavascriptInterface
        public void http(final String url, final String body, final String cb) {
            new Thread(new Runnable() {
                public void run() {
                    int code;
                    String text;
                    try {
                        String[] r = request(url, body);
                        code = Integer.parseInt(r[0]);
                        text = r[1];
                    } catch (Exception e) {
                        code = -1;
                        text = e.getClass().getSimpleName() + ": " + e.getMessage();
                    }
                    js("window.__httpCb&&window.__httpCb(" + JSONObject.quote(cb) + "," + code + "," + JSONObject.quote(text) + ")");
                }
            }).start();
        }

        /** GET with the same https-only rules as http(); used for the update check (version.json). */
        @JavascriptInterface
        public void httpGet(final String url, final String cb) {
            new Thread(new Runnable() {
                public void run() {
                    int code;
                    String text;
                    try {
                        String[] r = request(url, null);
                        code = Integer.parseInt(r[0]);
                        text = r[1];
                    } catch (Exception e) {
                        code = -1;
                        text = e.getClass().getSimpleName() + ": " + e.getMessage();
                    }
                    js("window.__httpCb&&window.__httpCb(" + JSONObject.quote(cb) + "," + code + "," + JSONObject.quote(text) + ")");
                }
            }).start();
        }

        /** The Paste button on the sync screen. Android 12+ shows its own "pasted from" notice. */
        @JavascriptInterface
        public String readClipboard() {
            try {
                ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                if (cm == null || !cm.hasPrimaryClip() || cm.getPrimaryClip().getItemCount() == 0) return "";
                CharSequence t = cm.getPrimaryClip().getItemAt(0).coerceToText(MainActivity.this);
                return t == null ? "" : t.toString();
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public String version() {
            return "1.8";
        }
    }
}
