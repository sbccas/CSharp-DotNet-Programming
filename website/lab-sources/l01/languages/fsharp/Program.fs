module Program

open System

let add (a: int) (b: int) : int =
    let sum = a + b
    sum

[<EntryPoint>]
let main args =
    let total = add 40 2
    Console.WriteLine("Total = " + string total)
    0
