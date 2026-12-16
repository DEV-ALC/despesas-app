package com.despesas.alc;

import com.getcapacitor.BridgeActivity;
import android.os.Bundle;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AndroidAppVersionPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
