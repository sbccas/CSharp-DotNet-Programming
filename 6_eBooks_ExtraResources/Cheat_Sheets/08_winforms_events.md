---
group: cheat-sheets
order: 8
title: Windows Forms events
summary: How events are attached and the order that matters.
units: [3]
---

# Windows Forms events

```csharp
btnSave.Click += btnSave_Click;
private void btnSave_Click(object? sender, EventArgs e) { }
```

- `sender` is the object that raised the event. `e` carries details.
- One handler may serve several controls; test `sender`.
- **Form order:** constructor → `Load` → `Shown` ... `FormClosing` (can cancel with `e.Cancel`) → `FormClosed`.
- Setting `Text` or `Checked` by code also raises the change events.
- `Timer.Tick` runs on the form's thread; long work in a handler freezes the window.
