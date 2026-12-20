// Switches Apple Terminal between Aven Light and Aven Dark as soon as macOS changes appearance.
// Started by terminal.zsh; only one copy runs at a time and it exits with Terminal.
// Build: swiftc -O aven.swift -o aven
import AppKit

let lockPath = NSTemporaryDirectory() + "aven.lock"
guard open(lockPath, O_CREAT | O_RDWR | O_EXLOCK | O_NONBLOCK | O_CLOEXEC, 0o600) >= 0 else { exit(0) }

guard let terminal = NSRunningApplication
    .runningApplications(withBundleIdentifier: "com.apple.Terminal").first else { exit(0) }

// Leave the tab that started this, or Terminal would warn when closing it.
_ = setsid()

let script = URL(fileURLWithPath: CommandLine.arguments[0])
    .resolvingSymlinksInPath().deletingLastPathComponent()
    .appendingPathComponent("apply.applescript").path

func apply() {
    CFPreferencesAppSynchronize(kCFPreferencesAnyApplication)
    let style = CFPreferencesCopyAppValue("AppleInterfaceStyle" as CFString, kCFPreferencesAnyApplication) as? String
    let task = Process()
    task.executableURL = URL(fileURLWithPath: "/usr/bin/osascript")
    task.arguments = [script, style == "Dark" ? "Aven Dark" : "Aven Light"]
    task.standardOutput = FileHandle.nullDevice
    task.standardError = FileHandle.nullDevice
    try? task.run()
}

// Merge notifications that arrive together and give macOS time to save the setting.
var pending: DispatchWorkItem?
let observer = DistributedNotificationCenter.default().addObserver(
    forName: Notification.Name("AppleInterfaceThemeChangedNotification"),
    object: nil, queue: .main
) { _ in
    pending?.cancel()
    let work = DispatchWorkItem(block: apply)
    pending = work
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.2, execute: work)
}

let exitSource = DispatchSource.makeProcessSource(
    identifier: terminal.processIdentifier, eventMask: .exit, queue: .main)
exitSource.setEventHandler { exit(0) }
exitSource.resume()

RunLoop.main.run()
