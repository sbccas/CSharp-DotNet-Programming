// TraceWeaver: reads reference programs and writes copies with recording calls (__T.*) inserted.
//   TraceWeaver <input folder> <output folder>      every *.cs file in the input folder
// The original text is never changed except for insertions on the same line, so line numbers stay the same.
// Only the static methods of class Program are recorded. Supported statements: declarations, expression
// statements, if, while, do, for, foreach, switch, try/catch, checked/unchecked, return, break, continue,
// throw and blocks. Anything else stops the tool with an error, so a program is never recorded partly.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

class Weaver
{
    readonly string source;
    readonly SyntaxTree tree;
    readonly SemanticModel model;
    // Position -> text. `order` keeps insertions at the same position in the order they were added.
    readonly List<(int Pos, int Order, string Text)> inserts = new();
    readonly List<(int Start, int End)> removals = new();
    string method;
    string returnType;

    Weaver(string path)
    {
        source = File.ReadAllText(path).Replace("\r\n", "\n");
        tree = CSharpSyntaxTree.ParseText(source);
        var refs = ((string)AppContext.GetData("TRUSTED_PLATFORM_ASSEMBLIES")).Split(Path.PathSeparator)
            .Where(p => p.Contains("Microsoft.NETCore.App")).Select(p => MetadataReference.CreateFromFile(p));
        var compilation = CSharpCompilation.Create("ref", new[] { tree }, refs, new CSharpCompilationOptions(OutputKind.ConsoleApplication));
        var errors = compilation.GetDiagnostics().Where(d => d.Severity == DiagnosticSeverity.Error).ToList();
        if (errors.Count > 0) throw new Exception(Path.GetFileName(path) + ": " + errors[0]);
        model = compilation.GetSemanticModel(tree);
    }

    static string Q(string s) => SymbolDisplay.FormatLiteral(s, true);
    int Line(int pos) => tree.GetLineSpan(new Microsoft.CodeAnalysis.Text.TextSpan(pos, 0)).StartLinePosition.Line + 1;
    int Line(SyntaxNode n) => Line(n.SpanStart);
    void Ins(int pos, string text) => inserts.Add((pos, inserts.Count, text));

    static ITypeSymbol TypeOf(ISymbol s) => s is ILocalSymbol l ? l.Type : ((IParameterSymbol)s).Type;

    /// <summary>Recorder arguments for variables: name (with * when the declared type is object) and value.</summary>
    string Vars(IEnumerable<ISymbol> assigned, int position, int scopePosition = -1)
    {
        // Constants always have a value but are not reported by data-flow analysis.
        var consts = model.LookupSymbols(scopePosition < 0 ? position : scopePosition).OfType<ILocalSymbol>().Where(l => l.IsConst);
        // Data-flow analysis also reports variables of earlier loops; only names in scope here may be recorded.
        var visible = new HashSet<ISymbol>(model.LookupSymbols(scopePosition < 0 ? position : scopePosition), SymbolEqualityComparer.Default);
        var all = assigned.Where(visible.Contains).Concat(consts)
            .Where(s => s is ILocalSymbol || s is IParameterSymbol)
            .Where(s => !(s is IParameterSymbol p && p.Name == "args") && !s.IsImplicitlyDeclared)
            .Where(s => s.DeclaringSyntaxReferences.Length > 0 && s.DeclaringSyntaxReferences[0].Span.Start < position)
            .Distinct(SymbolEqualityComparer.Default)
            .OrderBy(s => s.DeclaringSyntaxReferences[0].Span.Start).ToList();
        return string.Concat(all.Select(s => ", " + Q((TypeOf(s).SpecialType == SpecialType.System_Object ? "*" : "") + s.Name) + ", " + s.Name));
    }

    /// <summary>Variables with a value that are in scope just after (or before) a statement of a block.</summary>
    string After(StatementSyntax s)
    {
        var flow = model.AnalyzeDataFlow(s);
        var visible = new HashSet<ISymbol>(model.LookupSymbols(s.Span.End - 1), SymbolEqualityComparer.Default);
        // Locals declared inside a nested statement (a loop variable) are out of scope afterwards.
        var inner = new HashSet<ISymbol>(s is LocalDeclarationStatementSyntax || s is ExpressionStatementSyntax
            ? Enumerable.Empty<ISymbol>() : flow.VariablesDeclared, SymbolEqualityComparer.Default);
        return Vars(flow.DefinitelyAssignedOnExit.Where(v => visible.Contains(v) && !inner.Contains(v)), s.Span.End, s.SpanStart);
    }
    string Before(StatementSyntax s) => Vars(model.AnalyzeDataFlow(s).DefinitelyAssignedOnEntry, s.SpanStart);
    string Cond(ExpressionSyntax e) => Vars(model.AnalyzeDataFlow(e).DefinitelyAssignedOnExit, e.Span.End, e.SpanStart);

    static string Writes(SyntaxNode n)
    {
        var names = new List<string>();
        foreach (var x in n.DescendantNodesAndSelf())
        {
            if (x is VariableDeclaratorSyntax { Initializer: not null } d) names.Add(d.Identifier.Text);
            else if (x is AssignmentExpressionSyntax { Left: IdentifierNameSyntax l }) names.Add(l.Identifier.Text);
            else if (x is PostfixUnaryExpressionSyntax { Operand: IdentifierNameSyntax p }) names.Add(p.Identifier.Text);
            else if (x is PrefixUnaryExpressionSyntax { Operand: IdentifierNameSyntax q } u && (u.IsKind(SyntaxKind.PreIncrementExpression) || u.IsKind(SyntaxKind.PreDecrementExpression))) names.Add(q.Identifier.Text);
        }
        return Q(string.Join(",", names));
    }

    string M => Q(method);

    void WrapCondition(ExpressionSyntax c)
    {
        Ins(c.SpanStart, $"__T.C({Line(c)}, {M}, {Q(c.ToString())}, (");
        Ins(c.Span.End, $"){Cond(c)})");
    }

    void Body(StatementSyntax s, string what)
    {
        if (s is not BlockSyntax b) throw new Exception($"line {Line(s)}: {what} needs a block in braces");
        foreach (var x in b.Statements) Visit(x);
    }

    void Visit(StatementSyntax s)
    {
        int line = Line(s);
        switch (s)
        {
            case BlockSyntax b:
                foreach (var x in b.Statements) Visit(x);
                return;
            case CheckedStatementSyntax c:
                Visit(c.Block);
                return;
            case LocalDeclarationStatementSyntax:
            case ExpressionStatementSyntax:
                Ins(s.SpanStart, $"__T.At({line}); ");
                Ins(s.Span.End, $" __T.S({line}, {M}, {Writes(s)}{After(s)});");
                return;
            case IfStatementSyntax i:
                if (i.Parent is not ElseClauseSyntax) Ins(i.SpanStart, $"__T.At({line}); ");
                WrapCondition(i.Condition);
                Body(i.Statement, "if");
                if (i.Else != null)
                {
                    if (i.Else.Statement is IfStatementSyntax nested) Visit(nested);
                    else Body(i.Else.Statement, "else");
                }
                return;
            case WhileStatementSyntax w:
                Ins(w.SpanStart, $"__T.At({line}); ");
                WrapCondition(w.Condition);
                Body(w.Statement, "while");
                return;
            case DoStatementSyntax d:
                WrapCondition(d.Condition);
                Body(d.Statement, "do");
                return;
            case ForStatementSyntax f:
            {
                if (f.Declaration == null || f.Condition == null || f.Incrementors.Count != 1)
                    throw new Exception($"line {line}: a for loop needs a declaration, a condition and one incrementor");
                removals.Add((f.Declaration.SpanStart, f.Declaration.Span.End));
                var vars = Cond(f.Condition);
                Ins(f.SpanStart, $"{{ __T.At({line}); {f.Declaration}; __T.S({line}, {M}, {Writes(f.Declaration)}{vars}); ");
                WrapCondition(f.Condition);
                Ins(f.Incrementors[0].Span.End, $", __T.S({line}, {M}, {Writes(f.Incrementors[0])}{vars})");
                Body(f.Statement, "for");
                Ins(f.Span.End, " }");
                return;
            }
            case ForEachStatementSyntax e:
            {
                if (e.Statement is not BlockSyntax { Statements.Count: > 0 } b) throw new Exception($"line {line}: foreach needs a non-empty block");
                Ins(e.SpanStart, $"__T.At({line}); ");
                Ins(b.OpenBraceToken.Span.End, $" __T.S({line}, {M}, {Q(e.Identifier.Text)}{Before(b.Statements[0])});");
                Body(b, "foreach");
                bool leaves = b.DescendantNodes().Any(x => x is BreakStatementSyntax || x is ReturnStatementSyntax);
                if (!leaves) Ins(e.Span.End, $" __T.N({line}, {M}{After(e)});");
                return;
            }
            case SwitchStatementSyntax w:
                Ins(w.SpanStart, $"__T.At({line}); ");
                foreach (var section in w.Sections)
                    foreach (var x in section.Statements)
                        if (!(x is BreakStatementSyntax)) Visit(x);
                return;
            case TryStatementSyntax t:
                if (t.Finally != null) throw new Exception($"line {line}: finally is not supported");
                Visit(t.Block);
                foreach (var c in t.Catches)
                {
                    string name = c.Declaration.Identifier.Text;
                    if (name == "")
                    {
                        name = "__ex";
                        Ins(c.Declaration.Type.Span.End, " __ex");
                    }
                    string vars = c.Block.Statements.Count > 0 ? Before(c.Block.Statements[0]) : Before(t);
                    // The exception variable itself is recorded by K, not as a variable.
                    vars = vars.Replace($", {Q(name)}, {name}", "");
                    Ins(c.Block.OpenBraceToken.Span.End, $" __T.K({Line(c)}, {M}, {name}{vars});");
                    hidden.Add(name);
                    foreach (var x in c.Block.Statements) Visit(x);
                }
                return;
            case ReturnStatementSyntax r when r.Expression != null:
                Ins(r.SpanStart, $"{{ __T.At({line}); {returnType} __r = ");
                removals.Add((r.ReturnKeyword.SpanStart, r.ReturnKeyword.Span.End));
                Ins(r.Span.End, $" __T.R({line}, {M}, \"=\", __r{Before(r)}); return __r; }}");
                return;
            case ReturnStatementSyntax r:
                Ins(r.SpanStart, $"__T.R({line}, {M}, \"\", null{Before(r)}); ");
                return;
            case BreakStatementSyntax:
            case ContinueStatementSyntax:
                Ins(s.SpanStart, $"__T.J({line}, {M}{Before(s)}); ");
                return;
            case ThrowStatementSyntax:
                Ins(s.SpanStart, $"__T.At({line}); __T.J({line}, {M}{Before(s)}); ");
                return;
            default:
                throw new Exception($"line {line}: {s.Kind()} is not supported");
        }
    }

    readonly HashSet<string> hidden = new();

    string Weave()
    {
        var program = tree.GetRoot().DescendantNodes().OfType<ClassDeclarationSyntax>().Single(c => c.Identifier.Text == "Program");
        foreach (var m in program.Members.OfType<MethodDeclarationSyntax>())
        {
            if (m.Body == null) throw new Exception($"{m.Identifier.Text}: only methods with a block body are supported");
            method = m.Identifier.Text;
            returnType = m.ReturnType.ToString();
            var symbol = model.GetDeclaredSymbol(m);
            var start = symbol.Parameters.Where(p => p.RefKind != RefKind.Out).Cast<ISymbol>().ToList();
            Ins(m.Body.OpenBraceToken.Span.End, $" __T.E({Line(m)}, {M}{Vars(start, m.Body.SpanStart + 1)});");
            foreach (var x in m.Body.Statements) Visit(x);
            bool falls = m.Body.Statements.Count == 0 || model.AnalyzeControlFlow(m.Body).EndPointIsReachable;
            if (falls)
            {
                int close = m.Body.CloseBraceToken.SpanStart;
                string vars = m.Body.Statements.Count == 0 ? Vars(start, close) : After(m.Body.Statements[^1]);
                Ins(close, $"__T.R({Line(close)}, {M}, \"\", null{vars}); ");
            }
        }
        // Apply insertions and removals from the end of the file to the beginning.
        var text = new StringBuilder(source);
        var edits = inserts.Select(i => (i.Pos, End: i.Pos, i.Order, i.Text)).Concat(removals.Select(r => (Pos: r.Start, r.End, Order: int.MaxValue, Text: "")));
        foreach (var e in edits.OrderByDescending(e => e.Pos).ThenByDescending(e => e.Order))
        {
            if (e.End > e.Pos) text.Remove(e.Pos, e.End - e.Pos);
            else text.Insert(e.Pos, e.Text);
        }
        string result = text.ToString();
        foreach (string h in hidden) result = result.Replace($", {Q(h)}, {h}", "");
        if (result.Count(c => c == '\n') != source.Count(c => c == '\n')) throw new Exception("line numbers changed");
        return result;
    }

    static int Main(string[] args)
    {
        Directory.CreateDirectory(args[1]);
        int failed = 0;
        foreach (string file in Directory.GetFiles(args[0], "*.cs").OrderBy(f => f, StringComparer.Ordinal))
        {
            try
            {
                File.WriteAllText(Path.Combine(args[1], Path.GetFileName(file)), new Weaver(file).Weave());
            }
            catch (Exception e)
            {
                Console.Error.WriteLine($"{Path.GetFileName(file)}: {e.Message}");
                failed++;
            }
        }
        return failed == 0 ? 0 : 1;
    }
}
