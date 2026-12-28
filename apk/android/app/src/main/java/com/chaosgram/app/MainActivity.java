package com.chaosgram.app;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import com.capacitorjs.plugins.splashscreen.SplashScreenPlugin;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginCall;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Super se pehle hi window background full splash: pehla frame hi
        // Splash.png, kala pal nahi. Theme mein bhi yehi set hai.
        getWindow().setBackgroundDrawableResource(R.drawable.splash_full);
        super.onCreate(savedInstanceState);
        getWindow().setBackgroundDrawableResource(R.drawable.splash_full);
        // Splash auto-hide band hai; web page 2s baad khud hide karti hai.
        // Safety: page load na ho to 6s baad native taraf se hide kar do,
        // taake splash hamesha ke liye atki na rahe.
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            try {
                SplashScreenPlugin plugin = (SplashScreenPlugin) getBridge().getPlugin("SplashScreen").getInstance();
                if (plugin != null) plugin.hide(new PluginCall(null, "SplashScreen", "fallback", "hide", new JSObject()));
            } catch (Exception ignored) {}
        }, 6000);
    }
}
