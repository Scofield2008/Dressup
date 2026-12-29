package com.dresup.app;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.common.moduleinstall.ModuleInstall;
import com.google.android.gms.common.moduleinstall.ModuleInstallClient;
import com.google.android.gms.common.moduleinstall.ModuleInstallRequest;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.segmentation.subject.SubjectSegmentation;
import com.google.mlkit.vision.segmentation.subject.SubjectSegmenter;
import com.google.mlkit.vision.segmentation.subject.SubjectSegmenterOptions;

import java.io.ByteArrayOutputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Fast on-device background removal using Google ML Kit Subject Segmentation
 * (runs on the phone's AI hardware via Google Play services).
 */
@CapacitorPlugin(name = "Cutout")
public class CutoutPlugin extends Plugin {
    private SubjectSegmenter segmenter;
    private final ExecutorService exec = Executors.newSingleThreadExecutor();

    private synchronized SubjectSegmenter seg() {
        if (segmenter == null) {
            segmenter = SubjectSegmentation.getClient(
                new SubjectSegmenterOptions.Builder().enableForegroundBitmap().build());
        }
        return segmenter;
    }

    /** Makes sure the ML Kit model is downloaded (call once at startup). */
    @PluginMethod
    public void prepare(PluginCall call) {
        ModuleInstallClient client = ModuleInstall.getClient(getContext());
        client.areModulesAvailable(seg())
            .addOnSuccessListener(r -> {
                if (r.areModulesAvailable()) {
                    JSObject o = new JSObject();
                    o.put("ready", true);
                    call.resolve(o);
                    return;
                }
                ModuleInstallRequest req = ModuleInstallRequest.newBuilder().addApi(seg()).build();
                client.installModules(req)
                    .addOnSuccessListener(x -> {
                        JSObject o = new JSObject();
                        o.put("ready", x.areModulesAlreadyInstalled());
                        o.put("installing", !x.areModulesAlreadyInstalled());
                        call.resolve(o);
                    })
                    .addOnFailureListener(e -> call.reject(String.valueOf(e.getMessage())));
            })
            .addOnFailureListener(e -> call.reject(String.valueOf(e.getMessage())));
    }

    /** { data: base64 image } → { data: base64 PNG with transparent background } */
    @PluginMethod
    public void remove(PluginCall call) {
        String data = call.getString("data");
        if (data == null) {
            call.reject("No image");
            return;
        }
        exec.execute(() -> {
            try {
                byte[] bytes = Base64.decode(data, Base64.DEFAULT);
                Bitmap bmp = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
                if (bmp == null) {
                    call.reject("Could not read image");
                    return;
                }
                seg().process(InputImage.fromBitmap(bmp, 0))
                    .addOnSuccessListener(exec, result -> {
                        Bitmap fg = result.getForegroundBitmap();
                        if (fg == null) {
                            call.reject("Nothing found in the photo");
                            return;
                        }
                        ByteArrayOutputStream out = new ByteArrayOutputStream();
                        fg.compress(Bitmap.CompressFormat.PNG, 100, out);
                        JSObject o = new JSObject();
                        o.put("data", Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP));
                        call.resolve(o);
                    })
                    .addOnFailureListener(exec, e -> call.reject(e.getMessage() == null ? "Cut-out failed" : e.getMessage()));
            } catch (Exception e) {
                call.reject(String.valueOf(e.getMessage()));
            }
        });
    }
}
