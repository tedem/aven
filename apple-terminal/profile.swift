// Writes the Aven Light and Aven Dark profiles from ../palette.json.
// Run by build.mjs, which names the folder to write to; needs the JetBrains Mono font.
import AppKit

let fontName = "JetBrainsMono-Regular"
let fontSize: CGFloat = 13

let folder = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let target = CommandLine.arguments.count > 1 ? URL(fileURLWithPath: CommandLine.arguments[1]) : folder
let paletteFile = folder.deletingLastPathComponent().appendingPathComponent("palette.json")
let palette = try JSONSerialization.jsonObject(with: Data(contentsOf: paletteFile)) as! [String: [String: Any]]

func archive(_ value: Any) -> Data {
    try! NSKeyedArchiver.archivedData(withRootObject: value, requiringSecureCoding: false)
}

func color(_ value: Any?) -> Data {
    let hex = UInt32((value as! String).dropFirst(), radix: 16)!
    return archive(NSColor(
        srgbRed: CGFloat((hex >> 16) & 0xFF) / 255,
        green: CGFloat((hex >> 8) & 0xFF) / 255,
        blue: CGFloat(hex & 0xFF) / 255,
        alpha: 1
    ))
}

guard let font = NSFont(name: fontName, size: fontSize) else {
    FileHandle.standardError.write(Data("Font not found: \(fontName)\n".utf8))
    exit(1)
}

for (mode, name) in [("light", "Aven Light"), ("dark", "Aven Dark")] {
    let colors = palette[mode]!
    var profile: [String: Any] = [
        "name": name,
        "type": "Window Settings",
        "ProfileCurrentVersion": 2.07,
        "Font": archive(font),
        "FontAntialias": true,
        "FontHeightSpacing": 1.12,
        "FontWidthSpacing": 1.0,
        "CursorType": 0,
        "CursorBlink": false,
        "columnCount": 118,
        "rowCount": 24,
        "ShowWindowSettingsNameInTitle": false,
        "BackgroundColor": color(colors["background"]),
        "TextColor": color(colors["text"]),
        "TextBoldColor": color(colors["strong"]),
        "CursorColor": color(colors["cursor"]),
        "SelectionColor": color(colors["terminalSelection"]),
    ]
    for (key, value) in colors["ansi"] as! [String: String] {
        profile["ANSI\(key.prefix(1).uppercased())\(key.dropFirst())Color"] = color(value)
    }

    let data = try PropertyListSerialization.data(fromPropertyList: profile, format: .xml, options: 0)
    try data.write(to: target.appendingPathComponent("\(name).terminal"))
}
