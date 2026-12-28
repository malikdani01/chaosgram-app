package com.chaosgram.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Super se pehle hi window background full splash: pehla frame hi
        // Splash.png, kala pal nahi. Theme mein bhi yehi set hai.
        getWindow().setBackgroundDrawableResource(R.drawable.splash_full);
        super.onCreate(savedInstanceState);
        getWindow().setBackgroundDrawableResource(R.drawable.splash_full);
    }
}
