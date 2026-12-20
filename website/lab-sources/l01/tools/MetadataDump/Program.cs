// MetadataDump: prints the manifest, metadata tables and IL of a compiled .NET assembly as JSON.
//   dotnet MetadataDump.dll <assembly.dll>   assembly report (reads <assembly>.pdb next to it, if present,
//                                            for the compiler's sequence points: IL offset to source line)
//   dotnet MetadataDump.dll --cts            C# keyword to .NET type table, read by reflection
// The IL is decoded directly from the method bodies in the file; nothing is invented.
using System.Collections.Immutable;
using System.Reflection;
using System.Reflection.Emit;
using System.Reflection.Metadata;
using System.Reflection.Metadata.Ecma335;
using System.Reflection.PortableExecutable;
using System.Text.Json;
using System.Text.Json.Nodes;

if (args.Length == 1 && args[0] == "--cts")
{
    Console.WriteLine(Cts.Report().ToJsonString(new JsonSerializerOptions { WriteIndented = true }));
    return 0;
}
if (args.Length != 1 || !File.Exists(args[0]))
{
    Console.Error.WriteLine("usage: MetadataDump <assembly.dll> | --cts");
    return 2;
}
using var stream = File.OpenRead(args[0]);
using var pe = new PEReader(stream);
var md = pe.GetMetadataReader();
string pdbPath = Path.ChangeExtension(args[0], ".pdb");
using var pdbProvider = File.Exists(pdbPath) ? MetadataReaderProvider.FromPortablePdbStream(File.OpenRead(pdbPath)) : null;
Console.WriteLine(new Dumper(md, pe, pdbProvider?.GetMetadataReader()).Report().ToJsonString(new JsonSerializerOptions { WriteIndented = true }));
return 0;

sealed class Dumper(MetadataReader md, PEReader pe, MetadataReader? pdb)
{
    static readonly Dictionary<short, OpCode> OpCodesByValue = typeof(OpCodes)
        .GetFields(BindingFlags.Public | BindingFlags.Static)
        .Select(f => (OpCode)f.GetValue(null)!)
        .ToDictionary(o => o.Value);

    readonly NameProvider names = new(md);

    public JsonObject Report()
    {
        var asm = md.GetAssemblyDefinition();
        var o = new JsonObject
        {
            ["name"] = md.GetString(asm.Name),
            ["version"] = asm.Version.ToString(),
            ["culture"] = asm.Culture.IsNil ? "neutral" : md.GetString(asm.Culture),
            ["publicKey"] = asm.PublicKey.IsNil ? "none" : "present",
            ["module"] = md.GetString(md.GetModuleDefinition().Name),
            ["kind"] = pe.PEHeaders.IsExe ? "exe" : "dll",
            ["entryPoint"] = EntryPoint(),
            ["attributes"] = new JsonArray(asm.GetCustomAttributes().Select(h => (JsonNode)Attribute(h)).ToArray()),
            ["references"] = new JsonArray(md.AssemblyReferences.Select(h =>
            {
                var r = md.GetAssemblyReference(h);
                return (JsonNode)new JsonObject
                {
                    ["token"] = Token(h),
                    ["name"] = md.GetString(r.Name),
                    ["version"] = r.Version.ToString(),
                    ["publicKeyToken"] = r.PublicKeyOrToken.IsNil ? "null" : Convert.ToHexString(md.GetBlobBytes(r.PublicKeyOrToken)).ToLowerInvariant(),
                };
            }).ToArray()),
            ["tables"] = Tables(),
            ["typeReferences"] = new JsonArray(md.TypeReferences.Select(h => (JsonNode)new JsonObject
            {
                ["token"] = Token(h),
                ["name"] = names.TypeRef(h),
            }).ToArray()),
            ["memberReferences"] = new JsonArray(md.MemberReferences.Select(h => (JsonNode)new JsonObject
            {
                ["token"] = Token(h),
                ["name"] = names.Member(h),
            }).ToArray()),
            ["types"] = new JsonArray(md.TypeDefinitions.Where(t => md.GetString(md.GetTypeDefinition(t).Name) != "<Module>").Select(t => (JsonNode)Type(t)).ToArray()),
        };
        return o;
    }

    static string Token(EntityHandle h) => $"0x{MetadataTokens.GetToken(h):X8}";
    static string Token(Handle h) => $"0x{MetadataTokens.GetToken(h):X8}";

    string? EntryPoint()
    {
        int token = pe.PEHeaders.CorHeader?.EntryPointTokenOrRelativeVirtualAddress ?? 0;
        if (token == 0) return null;
        var h = (MethodDefinitionHandle)MetadataTokens.EntityHandle(token);
        return names.MethodDef(h);
    }

    JsonObject Tables()
    {
        var o = new JsonObject();
        foreach (var t in new[] { TableIndex.Module, TableIndex.TypeRef, TableIndex.TypeDef, TableIndex.Field, TableIndex.MethodDef, TableIndex.Param, TableIndex.MemberRef, TableIndex.CustomAttribute, TableIndex.StandAloneSig, TableIndex.Assembly, TableIndex.AssemblyRef })
            o[t.ToString()] = md.GetTableRowCount(t);
        o["UserStrings"] = md.GetHeapSize(HeapIndex.UserString);
        return o;
    }

    JsonObject Attribute(CustomAttributeHandle h)
    {
        var a = md.GetCustomAttribute(h);
        string type = a.Constructor.Kind == HandleKind.MemberReference
            ? names.TypeOf(md.GetMemberReference((MemberReferenceHandle)a.Constructor).Parent)
            : names.TypeOf(md.GetMethodDefinition((MethodDefinitionHandle)a.Constructor).GetDeclaringType());
        var value = a.DecodeValue(new AttributeProvider());
        return new JsonObject
        {
            ["type"] = type,
            ["arguments"] = new JsonArray(value.FixedArguments.Select(x => (JsonNode)JsonValue.Create(x.Value?.ToString() ?? "null")!).ToArray()),
        };
    }

    JsonObject Type(TypeDefinitionHandle h)
    {
        var t = md.GetTypeDefinition(h);
        var attrs = t.Attributes;
        string kind = (attrs & TypeAttributes.Interface) != 0 ? "interface" : "class";
        string? baseType = t.BaseType.IsNil ? null : names.TypeOf(t.BaseType);
        if (baseType == "System.ValueType" || baseType == "System.Enum") kind = baseType == "System.Enum" ? "enum" : "struct";
        if (kind == "class" && (attrs & TypeAttributes.Abstract) != 0 && (attrs & TypeAttributes.Sealed) != 0) kind = "static class";
        return new JsonObject
        {
            ["token"] = Token(h),
            ["namespace"] = md.GetString(t.Namespace),
            ["name"] = md.GetString(t.Name),
            ["kind"] = kind,
            ["visibility"] = (attrs & TypeAttributes.VisibilityMask) == TypeAttributes.Public ? "public" : "internal",
            ["baseType"] = baseType,
            ["fields"] = new JsonArray(t.GetFields().Select(f =>
            {
                var fd = md.GetFieldDefinition(f);
                return (JsonNode)new JsonObject
                {
                    ["token"] = Token(f),
                    ["name"] = md.GetString(fd.Name),
                    ["type"] = fd.DecodeSignature(names, null),
                    ["visibility"] = Visibility((MethodAttributes)(int)(fd.Attributes & FieldAttributes.FieldAccessMask)),
                    ["static"] = (fd.Attributes & FieldAttributes.Static) != 0,
                };
            }).ToArray()),
            ["methods"] = new JsonArray(t.GetMethods().Select(m => (JsonNode)Method(m)).ToArray()),
        };
    }

    static string Visibility(MethodAttributes a) => (a & MethodAttributes.MemberAccessMask) switch
    {
        MethodAttributes.Public => "public",
        MethodAttributes.Private => "private",
        MethodAttributes.Family => "protected",
        MethodAttributes.Assembly => "internal",
        MethodAttributes.FamORAssem => "protected internal",
        MethodAttributes.FamANDAssem => "private protected",
        _ => "compiler-controlled",
    };

    JsonObject Method(MethodDefinitionHandle h)
    {
        var m = md.GetMethodDefinition(h);
        var sig = m.DecodeSignature(names, null);
        var parameters = m.GetParameters().Select(p => md.GetParameter(p)).Where(p => p.SequenceNumber > 0).OrderBy(p => p.SequenceNumber).Select(p => md.GetString(p.Name)).ToList();
        var o = new JsonObject
        {
            ["token"] = Token(h),
            ["name"] = md.GetString(m.Name),
            ["returnType"] = sig.ReturnType,
            ["parameters"] = new JsonArray(sig.ParameterTypes.Select((p, i) => (JsonNode)new JsonObject { ["type"] = p, ["name"] = i < parameters.Count ? parameters[i] : $"arg{i}" }).ToArray()),
            ["visibility"] = Visibility(m.Attributes),
            ["static"] = (m.Attributes & MethodAttributes.Static) != 0,
            ["rva"] = m.RelativeVirtualAddress != 0,
        };
        if (m.RelativeVirtualAddress == 0) return o;
        var body = pe.GetMethodBody(m.RelativeVirtualAddress);
        o["codeSize"] = body.GetILBytes()!.Length;
        o["maxStack"] = body.MaxStack;
        o["initLocals"] = body.LocalVariablesInitialized;
        o["locals"] = body.LocalSignature.IsNil
            ? new JsonArray()
            : new JsonArray(md.GetStandaloneSignature(body.LocalSignature).DecodeLocalSignature(names, null).Select(l => (JsonNode)JsonValue.Create(l)!).ToArray());
        o["il"] = Decode(body.GetILReader());
        if (pdb != null)
        {
            var debug = pdb.GetMethodDebugInformation(h.ToDebugInformationHandle());
            var points = debug.GetSequencePoints().ToList();
            o["sequencePoints"] = new JsonArray(points.Select(sp => (JsonNode)new JsonObject
            {
                ["offset"] = $"IL_{sp.Offset:x4}",
                ["document"] = sp.Document.IsNil ? null : Path.GetFileName(pdb.GetString(pdb.GetDocument(sp.Document).Name)),
                ["line"] = sp.IsHidden ? null : sp.StartLine,
                ["column"] = sp.IsHidden ? null : sp.StartColumn,
                ["endLine"] = sp.IsHidden ? null : sp.EndLine,
                ["endColumn"] = sp.IsHidden ? null : sp.EndColumn,
            }).ToArray());
        }
        return o;
    }

    JsonArray Decode(BlobReader r)
    {
        var list = new JsonArray();
        while (r.RemainingBytes > 0)
        {
            int offset = r.Offset;
            short value = r.ReadByte();
            if (value == 0xFE) value = unchecked((short)(0xFE00 | r.ReadByte()));
            var op = OpCodesByValue[value];
            string? operand = null;
            string? token = null;
            switch (op.OperandType)
            {
                case OperandType.InlineNone: break;
                case OperandType.ShortInlineI: operand = op == OpCodes.Ldc_I4_S ? ((sbyte)r.ReadByte()).ToString() : r.ReadByte().ToString(); break;
                case OperandType.ShortInlineVar: operand = r.ReadByte().ToString(); break;
                case OperandType.InlineVar: operand = r.ReadUInt16().ToString(); break;
                case OperandType.InlineI: operand = r.ReadInt32().ToString(); break;
                case OperandType.InlineI8: operand = r.ReadInt64().ToString(); break;
                case OperandType.ShortInlineR: operand = r.ReadSingle().ToString("R", System.Globalization.CultureInfo.InvariantCulture); break;
                case OperandType.InlineR: operand = r.ReadDouble().ToString("R", System.Globalization.CultureInfo.InvariantCulture); break;
                case OperandType.ShortInlineBrTarget: { int d = (sbyte)r.ReadByte(); operand = $"IL_{r.Offset + d:x4}"; break; }
                case OperandType.InlineBrTarget: { int d = r.ReadInt32(); operand = $"IL_{r.Offset + d:x4}"; break; }
                case OperandType.InlineSwitch:
                {
                    int n = r.ReadInt32();
                    var deltas = Enumerable.Range(0, n).Select(_ => r.ReadInt32()).ToArray();
                    operand = "(" + string.Join(", ", deltas.Select(d => $"IL_{r.Offset + d:x4}")) + ")";
                    break;
                }
                case OperandType.InlineString:
                {
                    int t = r.ReadInt32();
                    token = $"0x{t:X8}";
                    operand = JsonSerializer.Serialize(md.GetUserString(MetadataTokens.UserStringHandle(t & 0xFFFFFF)));
                    break;
                }
                default:
                {
                    int t = r.ReadInt32();
                    token = $"0x{t:X8}";
                    operand = names.Token(MetadataTokens.EntityHandle(t));
                    break;
                }
            }
            var ins = new JsonObject { ["offset"] = $"IL_{offset:x4}", ["opcode"] = op.Name };
            if (operand != null) ins["operand"] = operand;
            if (token != null) ins["token"] = token;
            list.Add(ins);
        }
        return list;
    }
}

/// <summary>Formats types and members in the style used by IL disassemblers.</summary>
sealed class NameProvider(MetadataReader md) : ISignatureTypeProvider<string, object?>
{
    public string GetPrimitiveType(PrimitiveTypeCode t) => t switch
    {
        PrimitiveTypeCode.Boolean => "bool",
        PrimitiveTypeCode.Char => "char",
        PrimitiveTypeCode.SByte => "int8",
        PrimitiveTypeCode.Byte => "uint8",
        PrimitiveTypeCode.Int16 => "int16",
        PrimitiveTypeCode.UInt16 => "uint16",
        PrimitiveTypeCode.Int32 => "int32",
        PrimitiveTypeCode.UInt32 => "uint32",
        PrimitiveTypeCode.Int64 => "int64",
        PrimitiveTypeCode.UInt64 => "uint64",
        PrimitiveTypeCode.Single => "float32",
        PrimitiveTypeCode.Double => "float64",
        PrimitiveTypeCode.IntPtr => "native int",
        PrimitiveTypeCode.UIntPtr => "native uint",
        PrimitiveTypeCode.Object => "object",
        PrimitiveTypeCode.String => "string",
        PrimitiveTypeCode.Void => "void",
        PrimitiveTypeCode.TypedReference => "typedref",
        _ => t.ToString(),
    };

    public string GetTypeFromDefinition(MetadataReader r, TypeDefinitionHandle h, byte kind) => Prefix(kind) + TypeDef(h);
    public string GetTypeFromReference(MetadataReader r, TypeReferenceHandle h, byte kind) => Prefix(kind) + TypeRef(h);
    public string GetTypeFromSpecification(MetadataReader r, object? c, TypeSpecificationHandle h, byte kind) => r.GetTypeSpecification(h).DecodeSignature(this, c);
    public string GetSZArrayType(string e) => e + "[]";
    public string GetArrayType(string e, ArrayShape s) => e + "[" + new string(',', s.Rank - 1) + "]";
    public string GetByReferenceType(string e) => e + "&";
    public string GetPointerType(string e) => e + "*";
    public string GetPinnedType(string e) => e + " pinned";
    public string GetGenericInstantiation(string g, ImmutableArray<string> a) => g + "<" + string.Join(", ", a) + ">";
    public string GetGenericTypeParameter(object? c, int i) => "!" + i;
    public string GetGenericMethodParameter(object? c, int i) => "!!" + i;
    public string GetFunctionPointerType(MethodSignature<string> s) => "method " + s.ReturnType + " *(" + string.Join(", ", s.ParameterTypes) + ")";
    public string GetModifiedType(string m, string u, bool req) => u;

    static string Prefix(byte kind) => kind == (byte)SignatureTypeKind.ValueType ? "valuetype " : kind == (byte)SignatureTypeKind.Class ? "class " : "";

    public string TypeDef(TypeDefinitionHandle h)
    {
        var t = md.GetTypeDefinition(h);
        string name = md.GetString(t.Name);
        if (t.IsNested) return TypeDef(t.GetDeclaringType()) + "/" + name;
        string ns = md.GetString(t.Namespace);
        return ns.Length > 0 ? ns + "." + name : name;
    }

    public string TypeRef(TypeReferenceHandle h)
    {
        var t = md.GetTypeReference(h);
        string ns = md.GetString(t.Namespace);
        string name = (ns.Length > 0 ? ns + "." : "") + md.GetString(t.Name);
        return t.ResolutionScope.Kind switch
        {
            HandleKind.AssemblyReference => "[" + md.GetString(md.GetAssemblyReference((AssemblyReferenceHandle)t.ResolutionScope).Name) + "]" + name,
            HandleKind.TypeReference => TypeRef((TypeReferenceHandle)t.ResolutionScope) + "/" + md.GetString(t.Name),
            _ => name,
        };
    }

    /// <summary>Type name without assembly scope, for display of base types and attributes.</summary>
    public string TypeOf(EntityHandle h) => h.Kind switch
    {
        HandleKind.TypeDefinition => TypeDef((TypeDefinitionHandle)h),
        HandleKind.TypeReference => System.Text.RegularExpressions.Regex.Replace(TypeRef((TypeReferenceHandle)h), @"^\[[^\]]+\]", ""),
        HandleKind.TypeSpecification => md.GetTypeSpecification((TypeSpecificationHandle)h).DecodeSignature(this, null),
        _ => h.Kind.ToString(),
    };

    string Owner(EntityHandle h) => h.Kind switch
    {
        HandleKind.TypeDefinition => TypeDef((TypeDefinitionHandle)h),
        HandleKind.TypeReference => TypeRef((TypeReferenceHandle)h),
        HandleKind.TypeSpecification => md.GetTypeSpecification((TypeSpecificationHandle)h).DecodeSignature(this, null),
        _ => h.Kind.ToString(),
    };

    static string Sig(MethodSignature<string> s, string owner, string name) =>
        (s.Header.IsInstance ? "instance " : "") + s.ReturnType + " " + owner + "::" + name + "(" + string.Join(", ", s.ParameterTypes) + ")";

    public string MethodDef(MethodDefinitionHandle h)
    {
        var m = md.GetMethodDefinition(h);
        return Sig(m.DecodeSignature(this, null), TypeDef(m.GetDeclaringType()), md.GetString(m.Name));
    }

    public string Member(MemberReferenceHandle h)
    {
        var m = md.GetMemberReference(h);
        string owner = Owner(m.Parent);
        string name = md.GetString(m.Name);
        return m.GetKind() == MemberReferenceKind.Method
            ? Sig(m.DecodeMethodSignature(this, null), owner, name)
            : m.DecodeFieldSignature(this, null) + " " + owner + "::" + name;
    }

    public string Token(EntityHandle h) => h.Kind switch
    {
        HandleKind.MethodDefinition => MethodDef((MethodDefinitionHandle)h),
        HandleKind.MemberReference => Member((MemberReferenceHandle)h),
        HandleKind.FieldDefinition => FieldDef((FieldDefinitionHandle)h),
        HandleKind.TypeDefinition => TypeDef((TypeDefinitionHandle)h),
        HandleKind.TypeReference => TypeRef((TypeReferenceHandle)h),
        HandleKind.TypeSpecification => md.GetTypeSpecification((TypeSpecificationHandle)h).DecodeSignature(this, null),
        HandleKind.MethodSpecification => MethodSpec((MethodSpecificationHandle)h),
        _ => h.Kind.ToString(),
    };

    string FieldDef(FieldDefinitionHandle h)
    {
        var f = md.GetFieldDefinition(h);
        return f.DecodeSignature(this, null) + " " + TypeDef(f.GetDeclaringType()) + "::" + md.GetString(f.Name);
    }

    string MethodSpec(MethodSpecificationHandle h)
    {
        var s = md.GetMethodSpecification(h);
        return Token(s.Method) + " <" + string.Join(", ", s.DecodeSignature(this, null)) + ">";
    }
}

sealed class AttributeProvider : ICustomAttributeTypeProvider<string>
{
    public string GetPrimitiveType(PrimitiveTypeCode t) => t.ToString();
    public string GetSystemType() => "System.Type";
    public string GetSZArrayType(string e) => e + "[]";
    public string GetTypeFromDefinition(MetadataReader r, TypeDefinitionHandle h, byte k) => r.GetString(r.GetTypeDefinition(h).Name);
    public string GetTypeFromReference(MetadataReader r, TypeReferenceHandle h, byte k) => r.GetString(r.GetTypeReference(h).Name);
    public string GetTypeFromSerializedName(string n) => n;
    public PrimitiveTypeCode GetUnderlyingEnumType(string t) => PrimitiveTypeCode.Int32;
    public bool IsSystemType(string t) => t == "System.Type";
}

/// <summary>C# keyword types and their CTS types, read from the running runtime by reflection.</summary>
static class Cts
{
    public static JsonObject Report()
    {
        var rows = new (string Keyword, Type Type)[]
        {
            ("bool", typeof(bool)), ("byte", typeof(byte)), ("sbyte", typeof(sbyte)), ("char", typeof(char)),
            ("short", typeof(short)), ("ushort", typeof(ushort)), ("int", typeof(int)), ("uint", typeof(uint)),
            ("long", typeof(long)), ("ulong", typeof(ulong)), ("float", typeof(float)), ("double", typeof(double)),
            ("decimal", typeof(decimal)), ("nint", typeof(nint)), ("nuint", typeof(nuint)),
            ("string", typeof(string)), ("object", typeof(object)),
        };
        var list = new JsonArray();
        foreach (var (kw, t) in rows)
        {
            var cls = t.GetCustomAttribute<CLSCompliantAttribute>();
            list.Add(new JsonObject
            {
                ["keyword"] = kw,
                ["type"] = t.FullName,
                ["category"] = t.IsValueType ? "value type" : "reference type",
                ["clsCompliant"] = cls is null || cls.IsCompliant,
                ["managedSizeBytes"] = t.IsValueType ? (t == typeof(nint) || t == typeof(nuint) ? null : (JsonNode?)JsonValue.Create(SizeOf(t))) : null,
                ["baseType"] = t.BaseType?.FullName,
                ["assembly"] = t.Assembly.GetName().Name,
            });
        }
        return new JsonObject { ["runtime"] = System.Runtime.InteropServices.RuntimeInformation.FrameworkDescription, ["types"] = list };
    }

    static int SizeOf(Type t) => (int)typeof(System.Runtime.CompilerServices.Unsafe).GetMethod("SizeOf")!.MakeGenericMethod(t).Invoke(null, null)!;
}
