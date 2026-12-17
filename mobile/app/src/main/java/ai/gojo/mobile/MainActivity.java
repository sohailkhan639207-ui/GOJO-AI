package ai.gojo.mobile;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.SslErrorHandler;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

public final class MainActivity extends Activity {
    private static final String URL_KEY = "web_url";
    private WebView webView;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(11, 11, 9));
        getWindow().setNavigationBarColor(Color.rgb(11, 11, 9));
        String compiled = BuildConfig.GOJO_WEB_URL.trim();
        String saved = getPreferences(MODE_PRIVATE).getString(URL_KEY, "");
        String initial = compiled.isEmpty() ? saved : compiled;
        if (isHttpsUrl(initial)) openSite(initial); else showSetup(saved);
    }

    private boolean isHttpsUrl(String value) {
        try {
            Uri uri = Uri.parse(value);
            return "https".equalsIgnoreCase(uri.getScheme()) && uri.getHost() != null;
        } catch (Exception ignored) { return false; }
    }

    private void showSetup(String saved) {
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setGravity(android.view.Gravity.CENTER_VERTICAL);
        page.setPadding(28, 32, 28, 32);
        page.setBackgroundColor(Color.rgb(11, 11, 9));

        TextView title = new TextView(this);
        title.setText("GOJO AI");
        title.setTextColor(Color.rgb(201, 168, 76));
        title.setTextSize(30);
        title.setGravity(android.view.Gravity.CENTER);
        page.addView(title, params());

        TextView info = new TextView(this);
        info.setText("Enter the HTTPS address of your deployed GOJO AI website.");
        info.setTextColor(Color.LTGRAY);
        info.setTextSize(15);
        info.setGravity(android.view.Gravity.CENTER);
        info.setPadding(0, 18, 0, 22);
        page.addView(info, params());

        EditText input = new EditText(this);
        input.setSingleLine(true);
        input.setHint("https://your-gojo-domain.example");
        input.setText(saved);
        input.setTextColor(Color.WHITE);
        input.setHintTextColor(Color.GRAY);
        input.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_URI);
        page.addView(input, params());

        Button open = new Button(this);
        open.setText("Open GOJO AI");
        open.setOnClickListener(v -> {
            String url = input.getText().toString().trim();
            if (!isHttpsUrl(url)) {
                Toast.makeText(this, "Enter a valid HTTPS address.", Toast.LENGTH_LONG).show();
                return;
            }
            getPreferences(MODE_PRIVATE).edit().putString(URL_KEY, url).apply();
            openSite(url);
        });
        page.addView(open, params());

        TextView privacy = new TextView(this);
        privacy.setText("No background audio recording. Sign-in and private actions are handled by the GOJO website.");
        privacy.setTextColor(Color.GRAY);
        privacy.setTextSize(12);
        privacy.setGravity(android.view.Gravity.CENTER);
        privacy.setPadding(0, 22, 0, 0);
        page.addView(privacy, params());
        setContentView(page);
    }

    private LinearLayout.LayoutParams params() {
        return new LinearLayout.LayoutParams(-1, -2);
    }

    private void openSite(String url) {
        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSafeBrowsingEnabled(true);
        webView.setBackgroundColor(Color.rgb(11, 11, 9));
        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!"https".equalsIgnoreCase(uri.getScheme())) return true;
                String current = view.getUrl();
                if (current != null && uri.getHost() != null
                        && uri.getHost().equalsIgnoreCase(Uri.parse(current).getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                catch (Exception ignored) {
                    Toast.makeText(MainActivity.this, "Could not open this link.", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
            @Override public void onReceivedSslError(WebView view, SslErrorHandler handler,
                    android.net.http.SslError error) { handler.cancel(); }
        });
        setContentView(webView);
        webView.loadUrl(url);
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }
}
