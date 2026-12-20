---
group: cheat-sheets
order: 9
title: Dialog controls
summary: File, font, colour, print dialogs and MessageBox.
units: [4]
---

# Dialog controls

```csharp
using var open = new OpenFileDialog { Filter = "Text files|*.txt|All files|*.*" };
if (open.ShowDialog() == DialogResult.OK)
{
    textBox1.Text = File.ReadAllText(open.FileName);
}
```

| Dialog | Result property | Note |
|---|---|---|
| OpenFileDialog / SaveFileDialog | `FileName` | the dialog does not read or write the file |
| FontDialog | `Font`, `Color` | `ShowColor = true` for colour |
| ColorDialog | `Color` | `FullOpen` shows custom colours |
| PrintDialog | `Document` | then call `PrintDocument.Print()` |
| MessageBox | return value `DialogResult` | choose `MessageBoxButtons` and `MessageBoxIcon` |

Always test the result before using the choice.
