// Database support for the automated checks of Unit 5 and the Student Management System. It is not part of any
// student program. Every check gets its own new database, named CS403_Test_<random>, on the server named by
// C403_TEST_SERVER, and drops only that database when it ends. It never touches any other database.
using System;
using System.Collections.Generic;
using System.IO;
using System.Text.RegularExpressions;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

internal static class DbKit
{
    private static string _server = "";

    public static string ConnectionString { get; private set; } = "";

    public static int Run(string[] setupScripts, Func<Form> create, string[] args, Action steps)
    {
        _server = Environment.GetEnvironmentVariable("C403_TEST_SERVER") ?? "";
        if (_server.Length == 0)
        {
            Console.WriteLine("Check failed: C403_TEST_SERVER is not set. No database was used.");
            return 2;
        }

        string database = "CS403_Test_" + Guid.NewGuid().ToString("N");
        Execute(Master, "CREATE DATABASE [" + database + "]");
        try
        {
            ConnectionString = $"Server={_server};Database={database};Integrated Security=True;Connect Timeout=30";
            foreach (string script in setupScripts) { RunScript(Find(script)); }
            Environment.SetEnvironmentVariable("CS403_CONNECTION", ConnectionString);
            return Kit.Run(create, args, steps);
        }
        finally
        {
            SqlConnection.ClearAllPools();
            Execute(Master, $"ALTER DATABASE [{database}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [{database}]");
        }
    }

    private static string Master => $"Server={_server};Database=master;Integrated Security=True;Connect Timeout=60";

    /// <summary>Scripts are given relative to the project folder, which is the working folder of a check.</summary>
    private static string Find(string relative) => Path.GetFullPath(relative);

    private static void RunScript(string file)
    {
        foreach (string batch in Regex.Split(File.ReadAllText(file), @"^\s*GO\s*$", RegexOptions.Multiline | RegexOptions.IgnoreCase))
        {
            if (batch.Trim().Length > 0) { Execute(ConnectionString, batch); }
        }
    }

    private static void Execute(string connectionString, string sql)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();
        using SqlCommand command = new SqlCommand(sql, connection) { CommandTimeout = 60 };
        command.ExecuteNonQuery();
    }

    /// <summary>One value read directly from the database, so that a check does not rely on what the form says.</summary>
    public static object? Scalar(string sql)
    {
        using SqlConnection connection = new SqlConnection(ConnectionString);
        connection.Open();
        using SqlCommand command = new SqlCommand(sql, connection);
        object? value = command.ExecuteScalar();
        return value is DBNull ? "NULL" : value;
    }

    public static void Sql(string sql) => Execute(ConnectionString, sql);

    /// <summary>The rows of a query, one line each, values separated by " | ".</summary>
    public static string Rows(string sql)
    {
        using SqlConnection connection = new SqlConnection(ConnectionString);
        connection.Open();
        using SqlCommand command = new SqlCommand(sql, connection);
        using SqlDataReader reader = command.ExecuteReader();
        List<string> lines = new List<string>();
        while (reader.Read())
        {
            object[] values = new object[reader.FieldCount];
            reader.GetValues(values);
            lines.Add(string.Join(" | ", Array.ConvertAll(values, v => v is DBNull ? "NULL" : Convert.ToString(v, System.Globalization.CultureInfo.InvariantCulture))));
        }

        return string.Join("; ", lines);
    }
}
