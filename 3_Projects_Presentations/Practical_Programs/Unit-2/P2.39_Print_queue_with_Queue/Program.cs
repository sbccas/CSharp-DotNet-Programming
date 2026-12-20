using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        Queue<string> jobs = new Queue<string>();
        jobs.Enqueue("Asha: assignment.pdf");
        jobs.Enqueue("Ravi: report.docx");
        jobs.Enqueue("Meena: notice.pdf");

        Console.WriteLine("Waiting: " + jobs.Count);
        Console.WriteLine("Next:    " + jobs.Peek());

        int printed = 0;
        while (jobs.Count > 0)
        {
            string job = jobs.Dequeue();
            printed++;
            Console.WriteLine("Printing " + job + " (" + jobs.Count + " waiting)");
            if (printed == 1)
            {
                jobs.Enqueue("Kiran: poster.png");
                Console.WriteLine("New job: Kiran: poster.png");
            }
        }
        Console.WriteLine("Printed: " + printed);
    }
}
