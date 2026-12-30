package pl.szyszkastudio.starpatrol;

import android.os.Bundle;
import android.view.WindowManager;
import androidx.activity.EdgeToEdge;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // pasek przy aparacie w kolorze gry
        getWindow().getDecorView().setBackgroundColor(0xFF2B0B2E);
        ((android.view.View) getBridge().getWebView().getParent()).setBackgroundColor(0xFF2B0B2E);
        pelnyEkran();
        staleOdswiezanie();
    }

    /** Prosi o stałe, najwyższe odświeżanie (do 120 Hz). Bez tego telefon zmienia je po każdym oderwaniu palca i obraz szarpie. */
    private void staleOdswiezanie() {
        android.view.Display d = getWindowManager().getDefaultDisplay();
        android.view.Display.Mode teraz = d.getMode(), naj = teraz;
        for (android.view.Display.Mode m : d.getSupportedModes()) {
            if (m.getPhysicalWidth() == teraz.getPhysicalWidth() && m.getPhysicalHeight() == teraz.getPhysicalHeight()
                && m.getRefreshRate() > naj.getRefreshRate() + 1 && m.getRefreshRate() < 121) naj = m;
        }
        WindowManager.LayoutParams p = getWindow().getAttributes();
        p.preferredDisplayModeId = naj.getModeId();
        getWindow().setAttributes(p);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) pelnyEkran();
    }

    /** Chowa paski systemu; wracają na chwilę po przesunięciu palcem od krawędzi. */
    private void pelnyEkran() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }
}
