---
group: cheat-sheets
order: 15
title: Common errors and troubleshooting
summary: Messages students meet and what to check.
units: [1, 2, 3, 4, 5]
---

# Common errors and troubleshooting

| Message or symptom | Check |
|---|---|
| `CS0029` cannot implicitly convert | add a cast or use `Parse` / `TryParse` |
| `CS0103` name does not exist | spelling, scope, missing `using` |
| `NullReferenceException` | the object was never created or returned null |
| `IndexOutOfRangeException` | loop limit should be `< Length` |
| `FormatException` | use `TryParse` for typed input |
| Event code never runs | the handler is not attached with `+=` |
| Server not found | server name, instance running |
| Login failed (18456) | authentication method and permissions |
| Error 2627 / 547 | repeated key / broken constraint |
| Connection not open | call `Open` before executing |
| Open DataReader | close the reader before the next command |
| ACE provider not registered | install the provider of the same bitness, with permission |
