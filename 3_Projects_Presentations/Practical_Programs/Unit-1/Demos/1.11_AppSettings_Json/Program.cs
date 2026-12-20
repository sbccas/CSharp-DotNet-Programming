using System;
using Microsoft.Extensions.Configuration;

class Program
{
    static void Main(string[] args)
    {
        // 1. Build the configuration from appsettings.json (in the app's output folder).
        IConfiguration config = new ConfigurationBuilder()
            .AddJsonFile("appsettings.json", optional: false, reloadOnChange: false)
            .Build();

        // 2. Read values with "Section:Key" paths. Values are returned as strings.
        string collegeName = config["College:Name"] ?? "(not set)";
        string course = config["College:Course"] ?? "(not set)";
        Console.WriteLine("College: " + collegeName);
        Console.WriteLine("Course: " + course);

        // 3. Work with one section at a time.
        IConfigurationSection lab = config.GetSection("Lab");
        int maxStudents = int.Parse(lab["MaxStudents"] ?? "0");
        bool showWelcome = bool.Parse(lab["ShowWelcome"] ?? "false");
        Console.WriteLine("Lab room: " + lab["Room"] + ", capacity " + maxStudents);
        if (showWelcome)
        {
            Console.WriteLine("Welcome to the C#.NET lab!");
        }

        // 4. A missing key returns null instead of throwing an exception.
        string? missing = config["Lab:Projector"];
        Console.WriteLine("Lab:Projector is " + (missing == null ? "not configured" : missing));

        // 5. Connection strings have a helper method.
        Console.WriteLine("Database connection string found: " + (config.GetConnectionString("CollegeDb") != null));
    }
}
