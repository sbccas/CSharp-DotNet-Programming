---
group: cheat-sheets
order: 1
title: .NET architecture
summary: CLR, CIL, assemblies, namespaces and class libraries on one page.
units: [1]
---

# .NET architecture

| Term | One line |
|---|---|
| CLR | Runs managed code: loading, JIT compilation, garbage collection, exceptions |
| CTS | The type rules shared by .NET languages |
| CLS | The subset of CTS that public APIs should use to work across languages |
| CIL (MSIL) | The intermediate code produced by the compiler |
| JIT | Turns CIL into machine code when a method is first needed |
| Assembly | The built unit: a `.dll` or `.exe` with CIL, metadata and a manifest |
| Namespace | A logical grouping of names, for example `System.IO` |
| Class library | A project that builds reusable types, not an application |

**Path of a program:** C# source → compiler → assembly (CIL + metadata) → CLR loads it → JIT → machine code.

```powershell
dotnet new console -o Hello
dotnet build
dotnet run --project Hello
```
