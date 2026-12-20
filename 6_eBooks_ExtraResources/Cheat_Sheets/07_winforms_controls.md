---
group: cheat-sheets
order: 7
title: Windows Forms controls
summary: The Unit 3 controls with their most used members.
units: [3]
---

# Windows Forms controls

| Control | Key members | Main event |
|---|---|---|
| Form | `Text`, `AcceptButton`, `CancelButton` | `Load`, `FormClosing` |
| TextBox | `Text`, `Multiline`, `PasswordChar`, `MaxLength` | `TextChanged` |
| Label / LinkLabel | `Text`, `AutoSize`, `TextAlign` | `LinkClicked` |
| Button | `Text`, `Enabled`, `DialogResult` | `Click` |
| ListBox / ComboBox | `Items`, `SelectedIndex`, `SelectedItem`, `DropDownStyle` | `SelectedIndexChanged` |
| CheckBox / RadioButton | `Checked`, `ThreeState` | `CheckedChanged` |
| PictureBox | `Image`, `SizeMode` | |
| Panel | `AutoScroll`, `BorderStyle`, `Visible` | |
| ListView / TreeView | `Items`, `Columns`, `View` / `Nodes` | `SelectedIndexChanged` / `AfterSelect` |
| ToolStrip / StatusStrip | `Items`, `ToolTipText`, `Spring` | `Click` |
