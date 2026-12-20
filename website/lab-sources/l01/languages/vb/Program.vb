Imports System

Module Program
    Function Add(a As Integer, b As Integer) As Integer
        Dim sum As Integer = a + b
        Return sum
    End Function

    Sub Main(args As String())
        Dim total As Integer = Add(40, 2)
        Console.WriteLine("Total = " & total)
    End Sub
End Module
