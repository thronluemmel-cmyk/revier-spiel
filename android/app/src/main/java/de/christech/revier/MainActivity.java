package de.christech.revier;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.AtomicFile;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import org.json.JSONObject;
import org.json.JSONTokener;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** A single-origin shell. The live web app owns the game, updates and offline cache. */
public final class MainActivity extends Activity {
    private static final int PICK_FILE = 10, EXPORT_FILE = 11, CAMERA_PERMISSION = 12;
    private static final Uri HOME = Uri.parse(BuildConfig.GAME_URL);
    private final Handler handler = new Handler(Looper.getMainLooper());
    private WebView web;
    private FrameLayout root;
    private LinearLayout errorView;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest cameraRequest;
    private byte[] exportBytes;
    private View customView;
    private WebChromeClient.CustomViewCallback customCallback;
    private boolean foreground;
    private boolean mainFailed;
    private final Runnable checkpoint = new Runnable() {
        @Override public void run() {
            if (foreground) { saveGame(null); handler.postDelayed(this, 30000); }
        }
    };

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(24, 55, 43));
        setContentView(root);
        if (android.os.Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        createWebView();
        immerse();
    }

    private void createWebView() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(24, 55, 43));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setKeepScreenOn(true);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true); // system document picker, no broad storage permission
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setSupportMultipleWindows(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setUserAgentString(settings.getUserAgentString() + " REVIER-Android/" + BuildConfig.VERSION_NAME);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) { mainFailed = false; }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) return !trusted(request.getUrl());
                Uri url = request.getUrl();
                if (trusted(url)) {
                    if (url.getPath().equals(HOME.getPath() + "_android/export")) { beginExport(); return true; }
                    if (url.getPath().equals(HOME.getPath() + "_android/settings")) { showSettings(); return true; }
                    return false;
                }
                // A gesture or explicit confirmation is always needed to leave the app.
                if ("https".equals(url.getScheme())) askExternal(url);
                else toast("Dieser Link kann hier nicht geöffnet werden.");
                return true;
            }
            @Override public void onPageFinished(WebView view, String url) {
                if (!trusted(Uri.parse(url)) || mainFailed) return;
                if (errorView != null) { root.removeView(errorView); errorView = null; }
                try (InputStream input = getResources().openRawResource(R.raw.runtime)) {
                    java.io.ByteArrayOutputStream bytes = new java.io.ByteArrayOutputStream();
                    byte[] buffer = new byte[8192]; int count;
                    while ((count = input.read(buffer)) != -1) bytes.write(buffer, 0, count);
                    view.evaluateJavascript(bytes.toString("UTF-8"), null);
                } catch (Exception e) { toast("App-Steuerung konnte nicht geladen werden."); }
                immerse();
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showLoadError();
            }
            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, android.webkit.WebResourceResponse response) {
                if (request.isForMainFrame() && response.getStatusCode() >= 400) showLoadError();
            }
            @Override public boolean onRenderProcessGone(WebView view, android.webkit.RenderProcessGoneDetail detail) {
                root.removeView(view); view.destroy();
                toast("Die Grafik wurde unterbrochen. Der gespeicherte Spielstand wird neu geladen.");
                createWebView(); return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (!isGame()) { callback.onReceiveValue(null); return true; }
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                String[] accept = params.getAcceptTypes();
                if (accept != null && accept.length > 0 && !accept[0].isEmpty()) intent.putExtra(Intent.EXTRA_MIME_TYPES, accept);
                try { startActivityForResult(intent, PICK_FILE); }
                catch (ActivityNotFoundException e) { fileCallback.onReceiveValue(null); fileCallback = null; toast("Keine Dateiauswahl verfügbar."); }
                return true;
            }
            @Override public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> {
                    boolean video = java.util.Arrays.asList(request.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE);
                    if (!trusted(request.getOrigin().buildUpon().path(HOME.getPath()).build()) || !isGame() || !video) { request.deny(); return; }
                    if (cameraRequest != null) cameraRequest.deny();
                    cameraRequest = request;
                    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) grantCamera();
                    else requestPermissions(new String[]{Manifest.permission.CAMERA}, CAMERA_PERMISSION);
                });
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest request) { if (cameraRequest == request) cameraRequest = null; }
            @Override public void onShowCustomView(View view, CustomViewCallback callback) {
                if (customView != null) { callback.onCustomViewHidden(); return; }
                customView = view; customCallback = callback; root.addView(view); immerse();
            }
            @Override public void onHideCustomView() { hideCustomView(); }
            @Override public boolean onCreateWindow(WebView view, boolean dialog, boolean userGesture, android.os.Message message) {
                if (!userGesture) return false;
                // target=_blank links are handled in a disposable view and require confirmation.
                WebView popup = new WebView(MainActivity.this);
                popup.setWebViewClient(new WebViewClient() {
                    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                        if ("https".equals(r.getUrl().getScheme())) askExternal(r.getUrl());
                        v.destroy(); return true;
                    }
                });
                ((WebView.WebViewTransport) message.obj).setWebView(popup); message.sendToTarget(); return true;
            }
        });
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(BuildConfig.GAME_URL);
    }

    private static boolean trusted(Uri url) {
        String path = url.getPath();
        if (path == null || path.contains("\\") || path.contains("/../") || path.contains("/./") || path.endsWith("/..")) return false;
        return "https".equals(url.getScheme()) && HOME.getHost().equals(url.getHost())
            && (url.getPort() == -1 || url.getPort() == 443)
            && url.getUserInfo() == null && path.startsWith(HOME.getPath());
    }
    private boolean isGame() { return web != null && web.getUrl() != null && trusted(Uri.parse(web.getUrl())); }
    private void toast(String text) { Toast.makeText(this, text, Toast.LENGTH_LONG).show(); }
    private void immerse() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }
    @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) immerse(); }
    @Override public void onConfigurationChanged(Configuration config) { super.onConfigurationChanged(config); immerse(); }
    @Override protected void onResume() {
        super.onResume(); foreground = true;
        if (web != null) { web.onResume(); web.resumeTimers(); web.evaluateJavascript("window.RevierCheckUpdates && window.RevierCheckUpdates(true)", null); }
        handler.removeCallbacks(checkpoint); handler.postDelayed(checkpoint, 30000); immerse();
    }
    @Override protected void onPause() {
        foreground = false; handler.removeCallbacks(checkpoint);
        saveGame(null); CookieManager.getInstance().flush();
        if (web != null) { web.onPause(); web.pauseTimers(); }
        super.onPause();
    }
    @Override protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        if (fileCallback != null) fileCallback.onReceiveValue(null);
        if (cameraRequest != null) cameraRequest.deny();
        if (web != null) { root.removeView(web); web.destroy(); }
        super.onDestroy();
    }

    private void grantCamera() {
        if (cameraRequest != null) {
            if (isGame()) cameraRequest.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); else cameraRequest.deny();
            cameraRequest = null;
        }
    }
    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (code == CAMERA_PERMISSION) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) grantCamera();
            else if (cameraRequest != null) { cameraRequest.deny(); cameraRequest = null; }
        }
    }
    private void askExternal(Uri url) {
        new AlertDialog.Builder(this).setTitle("Externe Website öffnen?")
            .setMessage(url.getHost() + " wird im Browser geöffnet. Dein Spiel bleibt gespeichert.")
            .setNegativeButton("Im Spiel bleiben", null).setPositiveButton("Öffnen", (d, w) -> saveGame(ok -> {
                if (!ok) { toast("Bitte zuerst den Spielstand sichern."); return; }
                try { startActivity(new Intent(Intent.ACTION_VIEW, url)); }
                catch (ActivityNotFoundException e) { toast("Kein Browser verfügbar."); }
            })).show();
    }
    private void hideCustomView() {
        if (customView != null) { root.removeView(customView); customView = null; customCallback.onCustomViewHidden(); customCallback = null; immerse(); }
    }
    @Override public void onBackPressed() { handleBack(); }
    private void handleBack() {
        if (customView != null) { hideCustomView(); return; }
        if (!isGame()) { showSettings(); return; }
        web.evaluateJavascript("(()=>{const ds=[...document.querySelectorAll('dialog[open]')];const d=ds[ds.length-1];if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();return true;}return false;})()", closed -> {
            if (!"true".equals(closed)) new AlertDialog.Builder(this).setTitle("REVIER verlassen?")
                .setMessage("Dein Spielstand wird vorher gespeichert.").setNegativeButton("Weiterspielen", null)
                .setNeutralButton("App-Einstellungen", (d, w) -> showSettings())
                .setPositiveButton("Speichern und schließen", (d, w) -> saveGame(ok -> {
                    if (ok) finish(); else toast("Speichern fehlgeschlagen. Bitte Spielstand exportieren.");
                })).show();
        });
    }

    private interface Saved { void done(boolean ok); }
    private void saveGame(Saved callback) {
        if (!isGame()) { if (callback != null) callback.done(false); return; }
        web.evaluateJavascript("(()=>{try{if(window.RevierBeforeUpdate && window.RevierBeforeUpdate()===false)return null;const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);data[k]=localStorage.getItem(k);}return JSON.stringify(data);}catch(e){return null;}})()", result -> {
            boolean ok = false;
            try {
                Object decoded = new JSONTokener(result).nextValue();
                if (decoded instanceof String) {
                    JSONObject data = new JSONObject((String) decoded);
                    if (data.has("revier-wildnis-v02")) {
                        AtomicFile file = new AtomicFile(new File(getFilesDir(), "save-snapshot.json"));
                        FileOutputStream out = null;
                        try { out = file.startWrite(); out.write(((String) decoded).getBytes(StandardCharsets.UTF_8)); file.finishWrite(out); }
                        catch (Exception e) { if (out != null) file.failWrite(out); throw e; }
                    }
                    ok = true;
                }
            } catch (Exception ignored) { /* Never erase a valid snapshot on an unsuccessful save. */ }
            if (callback != null) callback.done(ok);
        });
    }

    private void showSettings() {
        String engine = WebView.getCurrentWebViewPackage() == null ? "unbekannt" : WebView.getCurrentWebViewPackage().versionName;
        String[] items = {"Nach Spielupdates suchen", "Spielstand als Datei sichern", "Letzte App-Sicherung wiederherstellen", "Spiel sicher neu laden"};
        new AlertDialog.Builder(this).setTitle("REVIER · Android " + BuildConfig.VERSION_NAME)
            .setMessage("WebView: " + engine + "\nDie Spielversion steht unter Spieleinstellungen.")
            .setPositiveButton("Weiter", (d, w) -> new AlertDialog.Builder(this).setTitle("App-Einstellungen")
                .setItems(items, (choice, index) -> {
                    if (index == 0) web.evaluateJavascript("window.RevierCheckUpdates && window.RevierCheckUpdates(true)", null);
                    if (index == 1) web.evaluateJavascript("document.getElementById('export')?.click()", null);
                    if (index == 2) restoreSnapshot();
                    if (index == 3) new AlertDialog.Builder(this).setTitle("Spiel neu laden?").setNegativeButton("Abbrechen", null)
                        .setPositiveButton("Speichern und neu laden", (x, y) -> saveGame(ok -> { if (ok) web.reload(); else toast("Speichern fehlgeschlagen."); })).show();
                }).setNegativeButton("Zurück", null).show())
            .setNegativeButton("Schließen", null).show();
    }
    private void restoreSnapshot() {
        try {
            AtomicFile snapshot = new AtomicFile(new File(getFilesDir(), "save-snapshot.json"));
            JSONObject data = new JSONObject(new String(snapshot.readFully(), StandardCharsets.UTF_8));
            if (!data.has("revier-wildnis-v02") || !isGame()) throw new IllegalStateException();
            new AlertDialog.Builder(this).setTitle("Letzte App-Sicherung wiederherstellen?")
                .setMessage("Dies ersetzt die aktuellen lokalen Spielstände und Einstellungen durch die letzte automatisch gesicherte Fassung.")
                .setNegativeButton("Abbrechen", null).setPositiveButton("Wiederherstellen", (d, w) -> {
                    String script = "(()=>{try{const data=" + data + ";for(const [k,v] of Object.entries(data))localStorage.setItem(k,v);return true;}catch(e){return false;}})()";
                    web.evaluateJavascript(script, ok -> { if ("true".equals(ok)) web.reload(); else toast("Wiederherstellung fehlgeschlagen. Bitte eine exportierte Datei importieren."); });
                }).show();
        } catch (Exception e) { toast("Keine App-Sicherung verfügbar. Eine exportierte Datei kannst du auf der Karte importieren."); }
    }

    private void beginExport() {
        if (!isGame()) return;
        web.evaluateJavascript("JSON.stringify(window.__revierExport || null)", result -> {
            try {
                Object decoded = new JSONTokener(result).nextValue();
                JSONObject payload = new JSONObject((String) decoded);
                String encoded = payload.getString("base64");
                if (encoded.length() > 12_000_000) throw new IllegalArgumentException();
                exportBytes = Base64.decode(encoded, Base64.DEFAULT);
                String name = payload.optString("name", "revier-spielstand.json").replaceAll("[^a-zA-Z0-9._-]", "_");
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE, name);
                startActivityForResult(intent, EXPORT_FILE);
                web.evaluateJavascript("window.__revierExport=null", null);
            } catch (Exception e) { exportBytes = null; toast("Export fehlgeschlagen. Bitte erneut versuchen."); }
        });
    }
    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == PICK_FILE && fileCallback != null) {
            fileCallback.onReceiveValue(result == RESULT_OK && data != null && data.getData() != null ? new Uri[]{data.getData()} : null);
            fileCallback = null;
        }
        if (request == EXPORT_FILE) {
            if (result == RESULT_OK && data != null && data.getData() != null && exportBytes != null) {
                try (OutputStream out = getContentResolver().openOutputStream(data.getData(), "wt")) {
                    if (out == null) throw new java.io.IOException();
                    out.write(exportBytes); toast("Spielstanddatei gespeichert.");
                } catch (Exception e) { toast("Datei konnte nicht gespeichert werden."); }
            }
            exportBytes = null;
        }
        immerse();
    }
    private void showLoadError() {
        mainFailed = true;
        if (errorView != null) return;
        errorView = new LinearLayout(this); errorView.setOrientation(LinearLayout.VERTICAL);
        errorView.setPadding(32, 60, 32, 32); errorView.setBackgroundColor(Color.rgb(24, 55, 43));
        TextView text = new TextView(this); text.setTextColor(Color.WHITE); text.setTextSize(20);
        text.setText("REVIER ist noch nicht verfügbar.\n\nBeim ersten Start wird Internet benötigt. Danach ist die vollständig gespeicherte Spielversion auch offline verfügbar. Deine gespeicherten Spielstände bleiben erhalten.");
        Button retry = new Button(this); retry.setText("Erneut versuchen"); retry.setOnClickListener(v -> {
            root.removeView(errorView); errorView = null; web.loadUrl(BuildConfig.GAME_URL);
        });
        errorView.addView(text); errorView.addView(retry); root.addView(errorView, new FrameLayout.LayoutParams(-1, -1));
    }
}
