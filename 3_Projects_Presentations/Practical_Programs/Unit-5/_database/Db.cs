using System;

/// <summary>
/// Where the Unit 5 programs find their practice database. Windows (integrated) authentication is used, so no user
/// name or password is stored anywhere. To use another server, for example SQL Server Express, set the
/// environment variable CS403_CONNECTION; do not write credentials into the source code.
/// </summary>
internal static class Db
{
    public const string Default =
        @"Server=(localdb)\MSSQLLocalDB;Database=CS403_School;Integrated Security=True;Connect Timeout=30";

    public static string ConnectionString =>
        Environment.GetEnvironmentVariable("CS403_CONNECTION") is { Length: > 0 } custom ? custom : Default;
}
