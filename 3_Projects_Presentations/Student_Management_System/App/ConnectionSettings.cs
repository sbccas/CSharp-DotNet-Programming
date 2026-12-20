using Microsoft.Data.SqlClient;

namespace StudentManagement
{
    /// <summary>
    /// Where the database is. Order of preference: the CS403_CONNECTION environment variable, the settings file
    /// beside the program, then LocalDB. Only Windows authentication is used, so no password is ever stored.
    /// </summary>
    internal static class ConnectionSettings
    {
        public const string DefaultServer = @"(localdb)\MSSQLLocalDB";
        public const string DefaultDatabase = "CS403_StudentManagement";

        public static string SettingsFile { get; set; } = Path.Combine(AppContext.BaseDirectory, "connection-settings.txt");

        public static string Current
        {
            get
            {
                string? fromEnvironment = Environment.GetEnvironmentVariable("CS403_CONNECTION");
                if (!string.IsNullOrWhiteSpace(fromEnvironment))
                {
                    return fromEnvironment;
                }

                if (File.Exists(SettingsFile))
                {
                    string[] lines = File.ReadAllLines(SettingsFile);
                    if (lines.Length >= 2 && lines[0].Trim().Length > 0 && lines[1].Trim().Length > 0)
                    {
                        return Build(lines[0].Trim(), lines[1].Trim());
                    }
                }

                return Build(DefaultServer, DefaultDatabase);
            }
        }

        // The builder quotes each value, so typed text cannot add further settings.
        public static string Build(string server, string database) => new SqlConnectionStringBuilder
        {
            DataSource = server,
            InitialCatalog = database,
            IntegratedSecurity = true,
            ConnectTimeout = 15
        }.ConnectionString;

        public static void Save(string server, string database) =>
            File.WriteAllLines(SettingsFile, new[] { server, database });
    }
}
