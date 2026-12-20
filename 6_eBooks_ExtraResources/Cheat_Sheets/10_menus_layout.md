---
group: cheat-sheets
order: 10
title: Menus and layout containers
summary: MenuStrip, ToolStrip, StatusStrip and the layout controls.
units: [4]
---

# Menus and layout containers

```csharp
var file = new ToolStripMenuItem("&File");
var save = new ToolStripMenuItem("&Save", null, Save_Click) { ShortcutKeys = Keys.Control | Keys.S };
file.DropDownItems.Add(save);
menuStrip1.Items.Add(file);
```

| Container | Arranges |
|---|---|
| FlowLayoutPanel | one after another, wrapping (`FlowDirection`, `WrapContents`) |
| TableLayoutPanel | rows and columns (`Absolute`, `Percent`, `AutoSize`) |
| SplitContainer | two panels with a movable splitter |
| TabControl | pages chosen by tabs |
| GroupBox / Panel | a titled group / a scrollable area |

`Dock` fills an edge or the whole parent. `Anchor` keeps a distance from edges while resizing.
