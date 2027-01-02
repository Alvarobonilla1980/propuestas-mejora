#!/bin/bash
# Ejecuta Principal.java en un Android 14 simulado (Robolectric). Necesita Java 17 o más y Maven.
# Robolectric pide unas piezas de androidx.test que solo están en el servidor de Google: aquí se hacen unas mínimas propias.
cd "$(dirname "$0")"; python3 - <<'P'
import os
S = {
'espresso.IdlingResource': 'public interface IdlingResource { String getName(); boolean isIdleNow(); void registerIdleTransitionCallback(ResourceCallback c); interface ResourceCallback { void onTransitionToIdle(); } }',
'espresso.IdlingRegistry': 'public class IdlingRegistry { static final IdlingRegistry I = new IdlingRegistry(); public static IdlingRegistry getInstance() { return I; } public java.util.Collection<android.os.Looper> getLoopers() { return new java.util.ArrayList<>(); } public java.util.Collection<IdlingResource> getResources() { return new java.util.ArrayList<>(); } }',
'internal.platform.ThreadChecker': 'public interface ThreadChecker { }', 'internal.platform.app.ActivityInvoker': 'public interface ActivityInvoker { }',
'internal.platform.content.PermissionGranter': 'public interface PermissionGranter { }', 'internal.platform.os.ControlledLooper': 'public interface ControlledLooper { }',
'internal.platform.util.TestOutputEmitter': 'public class TestOutputEmitter { public static void dumpThreadStates(String s) { } }',
'internal.runner.intent.IntentMonitorImpl': 'public class IntentMonitorImpl implements androidx.test.runner.intent.IntentMonitor { public void signalIntent(android.content.Intent i) { } }',
'internal.runner.lifecycle.ActivityLifecycleMonitorImpl': 'import androidx.test.runner.lifecycle.*; public class ActivityLifecycleMonitorImpl implements ActivityLifecycleMonitor { final java.util.Map<android.app.Activity, Stage> m = new java.util.WeakHashMap<>(); public void signalLifecycleChange(Stage s, android.app.Activity a) { m.put(a, s); } public Stage getLifecycleStageOf(android.app.Activity a) { return m.get(a); } }',
'internal.runner.lifecycle.ApplicationLifecycleMonitorImpl': 'import androidx.test.runner.lifecycle.*; public class ApplicationLifecycleMonitorImpl implements ApplicationLifecycleMonitor { public void signalLifecycleChange(android.app.Application a, ApplicationStage s) { } }',
'platform.app.InstrumentationRegistry': 'public class InstrumentationRegistry { static android.app.Instrumentation i; public static android.app.Instrumentation getInstrumentation() { return i; } public static void registerInstance(android.app.Instrumentation x, android.os.Bundle b) { i = x; } }',
'platform.ui.InjectEventSecurityException': 'public class InjectEventSecurityException extends Exception { }', 'platform.ui.UiController': 'public interface UiController { }',
'runner.intent.IntentMonitor': 'public interface IntentMonitor { }', 'runner.intent.IntentMonitorRegistry': 'public class IntentMonitorRegistry { public static void registerInstance(IntentMonitor m) { } }',
'runner.intent.IntentStubber': 'public interface IntentStubber { android.app.Instrumentation.ActivityResult getActivityResultForIntent(android.content.Intent i); }',
'runner.intent.IntentStubberRegistry': 'public class IntentStubberRegistry { public static IntentStubber getInstance() { return null; } public static boolean isLoaded() { return false; } }',
'runner.lifecycle.ActivityLifecycleCallback': 'public interface ActivityLifecycleCallback { void onActivityLifecycleChanged(android.app.Activity a, Stage s); }',
'runner.lifecycle.ActivityLifecycleMonitor': 'public interface ActivityLifecycleMonitor { Stage getLifecycleStageOf(android.app.Activity a); }',
'runner.lifecycle.ActivityLifecycleMonitorRegistry': 'public class ActivityLifecycleMonitorRegistry { static ActivityLifecycleMonitor m; public static ActivityLifecycleMonitor getInstance() { return m; } public static void registerInstance(ActivityLifecycleMonitor x) { m = x; } }',
'runner.lifecycle.ApplicationLifecycleMonitor': 'public interface ApplicationLifecycleMonitor { }', 'runner.lifecycle.ApplicationLifecycleMonitorRegistry': 'public class ApplicationLifecycleMonitorRegistry { public static void registerInstance(ApplicationLifecycleMonitor m) { } }',
'runner.lifecycle.ApplicationStage': 'public enum ApplicationStage { PRE_ON_CREATE, CREATED }', 'runner.lifecycle.Stage': 'public enum Stage { PRE_ON_CREATE, CREATED, STARTED, RESUMED, PAUSED, STOPPED, RESTARTED, DESTROYED }' }
for k, v in S.items():
    p = 'src/test/java/androidx/test/' + k.replace('.', '/') + '.java'; os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w').write('package androidx.test.' + k.rsplit('.', 1)[0] + '; ' + v)
P
mvn -B test -Drobolectric.usePreinstrumentedJars=false -Drobolectric.offline=true -Drobolectric.dependency.dir="$HOME/.m2/repository/org/robolectric/android-all/14-robolectric-10818077" 2>&1 | grep -v "^Picked\|^\[INFO\] *$\|^Downloa\|^Progress\|WARNING"; exit ${PIPESTATUS[0]}
