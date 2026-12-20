/**
 * Lab L10 ADO.NET Architecture and Database Operations Explorer: the one authoritative simulation state.
 *
 * Every scenario is a pure, deterministic function from bounded choices to a list of steps. All panels of the
 * page draw the same step, so they cannot disagree. No database is contacted and nothing the student types is
 * executed. The C# shown by each scenario is compiled and run against SQL Server by scripts/verify-l10.mjs,
 * which compares the printed lines and the final table rows with this model.
 *
 * Only erasable TypeScript is used, so that the verification script can import this file directly in Node.
 */
import type { Step } from '../../lib/step-player/types.ts';

export const LAB_ID = 'L10';
export const LAB_TITLE = 'ADO.NET Architecture and Database Operations Explorer';
/** Text that must never appear in a production build while the lab is unapproved. */
export const LAB_MARKER = 'c403-lab-l10-model';

export interface Table {
  name: string;
  columns: string[];
  rows: string[][];
}
export interface MemoryRow {
  cells: string[];
  state: 'Unchanged' | 'Added' | 'Modified' | 'Deleted';
}
export interface AdoObject {
  name: string;
  type: string;
  state: string;
}
export interface Param {
  name: string;
  type: string;
  direction: 'Input' | 'Output' | 'ReturnValue';
  value: string;
}
export interface L10State {
  app: string;
  objects: AdoObject[];
  connection: 'Closed' | 'Open';
  sql: string;
  params: Param[];
  database: Table;
  /** The program's own copy of rows (DataTable or DataSet), or null when none exists. */
  memory: { name: string; columns: string[]; rows: MemoryRow[] } | null;
  /** Index of the database row the DataReader is on, or null. */
  cursor: number | null;
  /** Lines the program has printed so far. */
  result: string[];
  /** Index into the code of the line being carried out, or -1. */
  line: number;
  log: string[];
  explanation: string;
}

export interface Choice {
  id: string;
  label: string;
}
export interface NumberInput {
  label: string;
  min: number;
  max: number;
  def: number;
}
export interface Input {
  choice: string;
  value: number;
}
export interface Scenario {
  slug: string;
  title: string;
  short: string;
  summary: string;
  topics: string[];
  /** True when the subject is good practice that the official syllabus does not name as a topic. */
  supplementary: boolean;
  objectives: string[];
  choiceLabel: string;
  choices: Choice[];
  number?: NumberInput;
  code: (input: Input) => string[];
  trace: (input: Input) => Step<L10State>[];
  explore: string[];
  mistakes: { title: string; text: string }[];
  predict: { question: string; options: string[]; answer: number; why: string };
}

// ---- the fictional data (the same rows as Unit-5/_database/school-setup.sql) ----
export const STUDENTS: Table = {
  name: 'Student',
  columns: ['RollNo', 'FullName', 'Semester', 'Marks'],
  rows: [
    ['101', 'Asha Patel', '4', '78.50'],
    ['102', 'Ravi Shah', '4', '64.00'],
    ['103', 'Neha Desai', '2', '91.00'],
    ['104', 'Imran Khan', '4', 'NULL'],
    ['105', 'Meena Joshi', '6', '55.25'],
    ['106', 'Kiran Modi', '2', '38.00'],
  ],
};
export const ACCOUNTS: Table = {
  name: 'Account',
  columns: ['AccountId', 'Balance'],
  rows: [
    ['1', '500.00'],
    ['2', '0.00'],
  ],
};
const CITY: Record<string, string[]> = { Surat: ['Asha Patel', 'Neha Desai', 'Kiran Modi'], Navsari: ['Ravi Shah'], Valsad: [] };

const copy = (t: Table): Table => ({ name: t.name, columns: [...t.columns], rows: t.rows.map((r) => [...r]) });
const money = (n: number) => n.toFixed(2);

// ---- trace builder ----
function recorder(table: Table) {
  let state: L10State = {
    app: 'The form is waiting.',
    objects: [],
    connection: 'Closed',
    sql: '',
    params: [],
    database: copy(table),
    memory: null,
    cursor: null,
    result: [],
    line: -1,
    log: [],
    explanation: 'Nothing has happened yet.',
  };
  const steps: Step<L10State>[] = [{ id: 's0', title: 'Start', announce: 'Start. Nothing has happened yet.', state }];
  return {
    get state() {
      return state;
    },
    step(title: string, line: number, explanation: string, patch: Partial<L10State> = {}, prints: string[] = []) {
      state = {
        ...state,
        cursor: null,
        ...patch,
        line,
        explanation,
        result: [...state.result, ...prints],
        log: [...state.log, title],
      };
      steps.push({ id: `s${steps.length}`, title, announce: `${title}. ${explanation}`, state });
    },
    object(name: string, type: string, stateText: string): AdoObject[] {
      const others = state.objects.filter((o) => o.name !== name);
      const at = state.objects.findIndex((o) => o.name === name);
      others.splice(at < 0 ? others.length : at, 0, { name, type, state: stateText });
      return others;
    },
    steps,
  };
}

const CONNECT = 'using SqlConnection connection = new SqlConnection(connectionString);';
const bounded = (n: NumberInput, v: number) => (Number.isFinite(v) ? Math.min(n.max, Math.max(n.min, Math.trunc(v))) : n.def);

// ---- 1. architecture ----
const architecture: Scenario = {
  slug: 'architecture',
  title: 'ADO.NET architecture: connected and disconnected',
  short: 'Architecture',
  summary: 'Compare reading through a live connection with working on a copy in memory.',
  topics: ['c403-u5-t01', 'c403-u5-t02'],
  supplementary: false,
  objectives: ['Name the objects of a data provider', 'Tell connected and disconnected access apart'],
  choiceLabel: 'Way of working',
  choices: [
    { id: 'connected', label: 'Connected: DataReader' },
    { id: 'disconnected', label: 'Disconnected: DataAdapter and DataTable' },
  ],
  code: ({ choice }) =>
    choice === 'connected'
      ? [
          CONNECT,
          'using SqlCommand command = new SqlCommand("SELECT FullName FROM dbo.Student", connection);',
          'connection.Open();',
          'using SqlDataReader reader = command.ExecuteReader();',
          'int count = 0;',
          'while (reader.Read()) { count++; }',
          'Console.WriteLine($"Read {count} rows while the connection was {connection.State}");',
        ]
      : [
          CONNECT,
          'using SqlDataAdapter adapter = new SqlDataAdapter("SELECT FullName FROM dbo.Student", connection);',
          'DataTable students = new DataTable();',
          'adapter.Fill(students);',
          'Console.WriteLine($"Holding {students.Rows.Count} rows while the connection is {connection.State}");',
        ],
  trace: ({ choice }) => {
    const r = recorder(STUDENTS);
    r.step('Create the connection', 0, 'The connection object holds the settings. Nothing is open yet.', {
      app: 'A button was clicked.',
      objects: r.object('connection', 'SqlConnection', 'Closed'),
    });
    if (choice === 'connected') {
      r.step('Create the command', 1, 'The command holds the SQL text and knows its connection.', {
        objects: r.object('command', 'SqlCommand', 'Ready'),
        sql: 'SELECT FullName FROM dbo.Student',
      });
      r.step('Open the connection', 2, 'The program now has a live link to the server.', {
        connection: 'Open',
        objects: r.object('connection', 'SqlConnection', 'Open'),
      });
      r.step('Execute the reader', 3, 'The reader receives rows one at a time over the open connection.', {
        objects: r.object('reader', 'SqlDataReader', 'Before the first row'),
      });
      STUDENTS.rows.forEach((row, i) =>
        r.step(`Read row ${i + 1}`, 5, `The reader is on ${row[1]}. Only this row is available.`, {
          cursor: i,
          objects: r.object('reader', 'SqlDataReader', `On row ${i + 1}`),
        }),
      );
      r.step(
        'Print the count',
        6,
        'The connection was open for the whole reading. That is connected access.',
        { app: 'The count is shown.' },
        ['Read 6 rows while the connection was Open'],
      );
    } else {
      r.step('Create the adapter', 1, 'The adapter is the bridge between the database and memory.', {
        objects: r.object('adapter', 'SqlDataAdapter', 'Ready'),
        sql: 'SELECT FullName FROM dbo.Student',
      });
      r.step('Create an empty DataTable', 2, 'The table lives in the memory of the program.', {
        objects: r.object('students', 'DataTable', '0 rows'),
        memory: { name: 'students', columns: ['FullName'], rows: [] },
      });
      r.step('Fill', 3, 'Fill opens the connection, copies every row and closes the connection again.', {
        objects: r.object('students', 'DataTable', '6 rows'),
        memory: { name: 'students', columns: ['FullName'], rows: STUDENTS.rows.map((x) => ({ cells: [x[1]!], state: 'Unchanged' })) },
      });
      r.step(
        'Print the count',
        4,
        'The rows are still usable although the connection is closed. That is disconnected access.',
        { app: 'The count is shown.' },
        ['Holding 6 rows while the connection is Closed'],
      );
    }
    return r.steps;
  },
  explore: ['Run both ways and compare the connection status.', 'Find the step at which Fill closes the connection.'],
  mistakes: [
    { title: 'Thinking a DataTable is the database', text: 'It is a copy. Changing it does not change the database.' },
    { title: 'Keeping a reader open for a long time', text: 'The connection stays busy and cannot run another command.' },
  ],
  predict: {
    question: 'After adapter.Fill(students), what is the state of a connection that was closed before the call?',
    options: ['Open', 'Closed', 'Broken'],
    answer: 1,
    why: 'Fill opens a closed connection, reads the rows and closes it again.',
  },
};

// ---- 2. connection ----
const connectionScenario: Scenario = {
  slug: 'connection',
  title: 'Opening and closing a connection',
  short: 'Connection',
  summary: 'Follow the State property and see what happens when Open is called twice.',
  topics: ['c403-u5-t03'],
  supplementary: false,
  objectives: ['Read the State property', 'Close a connection reliably'],
  choiceLabel: 'What the program does',
  choices: [
    { id: 'close', label: 'Open, then Close' },
    { id: 'twice', label: 'Call Open twice' },
  ],
  code: ({ choice }) => [
    CONNECT,
    'Console.WriteLine(connection.State);',
    'connection.Open();',
    'Console.WriteLine(connection.State);',
    ...(choice === 'twice'
      ? ['try { connection.Open(); }', 'catch (InvalidOperationException) { Console.WriteLine("Already open"); }']
      : ['connection.Close();', 'Console.WriteLine(connection.State);']),
  ],
  trace: ({ choice }) => {
    const r = recorder(STUDENTS);
    r.step('Create the connection', 0, 'A new connection is closed.', { objects: r.object('connection', 'SqlConnection', 'Closed') });
    r.step('Print the state', 1, 'State is Closed.', {}, ['Closed']);
    r.step('Open', 2, 'The provider takes a connection from the pool or makes a new one.', {
      connection: 'Open',
      objects: r.object('connection', 'SqlConnection', 'Open'),
    });
    r.step('Print the state', 3, 'State is Open.', {}, ['Open']);
    if (choice === 'twice') {
      r.step('Open again', 4, 'An open connection cannot be opened; an InvalidOperationException is raised.', {
        app: 'The second Open fails.',
      });
      r.step('Handle the exception', 5, 'The handler reports it. The first opening is still in force.', {}, ['Already open']);
      r.step('Leave the method', 0, 'The using declaration closes and disposes the connection.', {
        connection: 'Closed',
        objects: r.object('connection', 'SqlConnection', 'Disposed'),
      });
    } else {
      r.step('Close', 4, 'Close returns the link to the pool. The object can be opened again.', {
        connection: 'Closed',
        objects: r.object('connection', 'SqlConnection', 'Closed'),
      });
      r.step('Print the state', 5, 'State is Closed again.', {}, ['Closed']);
    }
    return r.steps;
  },
  explore: ['Watch the connection status at each step.', 'Choose Call Open twice and read the explanation.'],
  mistakes: [
    { title: 'Forgetting to close', text: 'Connections run out. A using declaration closes even when an error occurs.' },
    { title: 'Sharing one open connection everywhere', text: 'Open late and close early; the pool makes this cheap.' },
  ],
  predict: {
    question: 'What does a second Open on an already open SqlConnection do?',
    options: ['Nothing', 'Raises InvalidOperationException', 'Opens a second link'],
    answer: 1,
    why: 'The connection object checks its own state and refuses.',
  },
};

// ---- 3. SELECT ----
const select: Scenario = {
  slug: 'select',
  title: 'Executing a SELECT command',
  short: 'SELECT',
  summary: 'Ask for one value with ExecuteScalar.',
  topics: ['c403-u5-t04'],
  supplementary: false,
  objectives: ['Build a SqlCommand', 'Use ExecuteScalar for a single value'],
  choiceLabel: 'Question',
  choices: [
    { id: 'count', label: 'How many students?' },
    { id: 'max', label: 'Highest marks?' },
  ],
  code: ({ choice }) => [
    CONNECT,
    `using SqlCommand command = new SqlCommand("SELECT ${choice === 'count' ? 'COUNT(*)' : 'MAX(Marks)'} FROM dbo.Student", connection);`,
    'connection.Open();',
    'object value = command.ExecuteScalar();',
    'Console.WriteLine(Convert.ToString(value, System.Globalization.CultureInfo.InvariantCulture));',
  ],
  trace: ({ choice }) => {
    const r = recorder(STUDENTS);
    const value = choice === 'count' ? '6' : '91.00';
    r.step('Create the connection', 0, 'The connection is closed.', { objects: r.object('connection', 'SqlConnection', 'Closed') });
    r.step('Create the command', 1, 'The SQL is fixed text; it contains nothing typed by a user.', {
      objects: r.object('command', 'SqlCommand', 'Ready'),
      sql: `SELECT ${choice === 'count' ? 'COUNT(*)' : 'MAX(Marks)'} FROM dbo.Student`,
    });
    r.step('Open', 2, 'A command needs an open connection to run.', {
      connection: 'Open',
      objects: r.object('connection', 'SqlConnection', 'Open'),
    });
    r.step('ExecuteScalar', 3, 'The server answers with one row and one column.', {
      objects: r.object('command', 'SqlCommand', `Returned ${value}`),
    });
    r.step('Show the value', 4, 'ExecuteScalar returns object, so the value is converted for display.', { app: 'The value is shown.' }, [
      value,
    ]);
    return r.steps;
  },
  explore: ['Switch the question and compare the SQL panel.'],
  mistakes: [
    { title: 'Using ExecuteNonQuery for a SELECT', text: 'It returns a count of changed rows, not the data.' },
    { title: 'Casting without thinking about NULL', text: 'MAX over no rows gives DBNull.Value.' },
  ],
  predict: {
    question: 'Which method returns the first column of the first row?',
    options: ['ExecuteReader', 'ExecuteNonQuery', 'ExecuteScalar'],
    answer: 2,
    why: 'ExecuteScalar is made for single values.',
  },
};

// ---- 4. parameters ----
const parameters: Scenario = {
  slug: 'parameters',
  title: 'Parameterized query',
  short: 'Parameters',
  summary: 'Send a value separately from the SQL text.',
  topics: ['c403-u5-t04'],
  supplementary: false,
  objectives: ['Add a typed parameter', 'Explain why the SQL text does not change'],
  choiceLabel: 'City to search for',
  choices: [
    { id: 'Surat', label: 'Surat' },
    { id: 'Navsari', label: 'Navsari' },
    { id: 'Valsad', label: 'Valsad' },
  ],
  code: ({ choice }) => [
    CONNECT,
    'using SqlCommand command = new SqlCommand("SELECT FullName FROM dbo.Student WHERE City = @City ORDER BY RollNo", connection);',
    `command.Parameters.Add("@City", SqlDbType.NVarChar, 40).Value = "${choice}";`,
    'connection.Open();',
    'using SqlDataReader reader = command.ExecuteReader();',
    'while (reader.Read()) { Console.WriteLine(reader.GetString(0)); }',
    'Console.WriteLine("Done");',
  ],
  trace: ({ choice }) => {
    const r = recorder(STUDENTS);
    const names = CITY[choice] ?? [];
    r.step('Create the connection', 0, 'The connection is closed.', { objects: r.object('connection', 'SqlConnection', 'Closed') });
    r.step('Create the command', 1, '@City is a placeholder. The SQL text is the same for every city.', {
      objects: r.object('command', 'SqlCommand', 'Ready'),
      sql: 'SELECT FullName FROM dbo.Student WHERE City = @City ORDER BY RollNo',
    });
    r.step('Add the parameter', 2, 'The value travels beside the SQL, with its type and size.', {
      params: [{ name: '@City', type: 'NVarChar(40)', direction: 'Input', value: choice }],
    });
    r.step('Open', 3, 'The connection opens.', { connection: 'Open', objects: r.object('connection', 'SqlConnection', 'Open') });
    r.step('Execute', 4, `The server finds ${names.length} matching row(s).`, {
      objects: r.object('reader', 'SqlDataReader', names.length ? 'Has rows' : 'No rows'),
    });
    names.forEach((name) =>
      r.step(
        `Read ${name}`,
        5,
        'One matching row is read.',
        { cursor: STUDENTS.rows.findIndex((x) => x[1] === name), objects: r.object('reader', 'SqlDataReader', `On ${name}`) },
        [name],
      ),
    );
    r.step('Finish', 6, 'Read returned false, so the loop ended.', { app: 'The names are listed.' }, ['Done']);
    return r.steps;
  },
  explore: ['Choose Valsad and see what an empty result looks like.'],
  mistakes: [
    { title: 'Putting quotes round the placeholder', text: "Write = @City, not = '@City'." },
    { title: 'Joining the value into the SQL', text: 'That allows SQL injection and breaks on apostrophes.' },
  ],
  predict: {
    question: 'For another city, what changes?',
    options: ['The SQL text', 'Only the parameter value', 'The connection string'],
    answer: 1,
    why: 'The text keeps its placeholder; only the value differs.',
  },
};

// ---- 5. DataReader ----
const reader: Scenario = {
  slug: 'datareader',
  title: 'Reading records with a DataReader',
  short: 'DataReader',
  summary: 'Move forward through rows, one at a time, and see what HasRows and IsClosed tell.',
  topics: ['c403-u5-t05'],
  supplementary: false,
  objectives: ['Loop with Read', 'Explain forward-only access'],
  choiceLabel: 'Semester',
  choices: [
    { id: '4', label: 'Semester 4' },
    { id: '2', label: 'Semester 2' },
    { id: '1', label: 'Semester 1' },
  ],
  code: ({ choice }) => [
    CONNECT,
    `using SqlCommand command = new SqlCommand("SELECT RollNo, FullName FROM dbo.Student WHERE Semester = ${choice} ORDER BY RollNo", connection);`,
    'connection.Open();',
    'SqlDataReader reader = command.ExecuteReader();',
    'Console.WriteLine($"HasRows: {reader.HasRows}");',
    'while (reader.Read())',
    '{',
    '    Console.WriteLine($"{reader.GetInt32(0)} {reader.GetString(1)}");',
    '}',
    'reader.Close();',
    'Console.WriteLine($"IsClosed: {reader.IsClosed}");',
  ],
  trace: ({ choice }) => {
    const r = recorder(STUDENTS);
    const rows = STUDENTS.rows.map((x, i) => ({ x, i })).filter((o) => o.x[2] === choice);
    r.step('Create the connection', 0, 'The connection is closed.', { objects: r.object('connection', 'SqlConnection', 'Closed') });
    r.step('Create the command', 1, 'The semester here is one of three fixed numbers written by the programmer.', {
      sql: `SELECT RollNo, FullName FROM dbo.Student WHERE Semester = ${choice} ORDER BY RollNo`,
      objects: r.object('command', 'SqlCommand', 'Ready'),
    });
    r.step('Open', 2, 'The connection opens.', { connection: 'Open', objects: r.object('connection', 'SqlConnection', 'Open') });
    r.step('ExecuteReader', 3, 'The reader starts before the first row.', {
      objects: r.object('reader', 'SqlDataReader', 'Before the first row'),
    });
    r.step('HasRows', 4, rows.length ? 'There is at least one row.' : 'The result is empty.', {}, [
      `HasRows: ${rows.length ? 'True' : 'False'}`,
    ]);
    rows.forEach((o, n) =>
      r.step(
        `Read row ${n + 1}`,
        7,
        `Read returned true. The reader cannot go back to an earlier row.`,
        { cursor: o.i, objects: r.object('reader', 'SqlDataReader', `On row ${n + 1}`) },
        [`${o.x[0]} ${o.x[1]}`],
      ),
    );
    r.step('Read returns false', 5, 'There are no more rows, so the loop ends.', {
      objects: r.object('reader', 'SqlDataReader', 'After the last row'),
    });
    r.step('Close the reader', 9, 'Closing the reader frees the connection for other commands.', {
      objects: r.object('reader', 'SqlDataReader', 'Closed'),
    });
    r.step('IsClosed', 10, 'The reader reports that it is closed.', { app: 'Done.' }, ['IsClosed: True']);
    return r.steps;
  },
  explore: ['Choose Semester 1 and check HasRows.'],
  mistakes: [
    { title: 'Reading a column before Read', text: 'The reader is before the first row at first.' },
    { title: 'Expecting a row count', text: 'A reader does not know the number of rows in advance.' },
  ],
  predict: {
    question: 'Can a DataReader move back to the previous row?',
    options: ['Yes, with Read(-1)', 'No, it is forward-only', 'Yes, after Close'],
    answer: 1,
    why: 'A reader is forward-only and read-only. Use a DataTable to move freely.',
  },
};

// ---- 6. INSERT ----
const insert: Scenario = {
  slug: 'insert',
  title: 'INSERT a record',
  short: 'INSERT',
  summary: 'Add a row and see how a repeated roll number is refused.',
  topics: ['c403-u5-t04'],
  supplementary: false,
  objectives: ['Use ExecuteNonQuery', 'Handle a duplicate key'],
  choiceLabel: 'Name',
  choices: [
    { id: 'Sara Rana', label: 'Sara Rana' },
    { id: 'Dev Nair', label: 'Dev Nair' },
  ],
  number: { label: 'Roll number (100 to 999)', min: 100, max: 999, def: 201 },
  code: ({ choice, value }) => [
    CONNECT,
    'using SqlCommand command = new SqlCommand("INSERT INTO dbo.Student (RollNo, FullName, Semester, DepartmentId) VALUES (@Roll, @Name, 1, 1)", connection);',
    `command.Parameters.Add("@Roll", SqlDbType.Int).Value = ${value};`,
    `command.Parameters.Add("@Name", SqlDbType.NVarChar, 60).Value = "${choice}";`,
    'connection.Open();',
    'try { Console.WriteLine($"{command.ExecuteNonQuery()} row inserted"); }',
    'catch (SqlException ex) { Console.WriteLine($"SqlException {ex.Number}"); }',
  ],
  trace: ({ choice, value }) => {
    const r = recorder(STUDENTS);
    const duplicate = STUDENTS.rows.some((x) => x[0] === String(value));
    r.step('Create the connection', 0, 'The connection is closed.', { objects: r.object('connection', 'SqlConnection', 'Closed') });
    r.step('Create the command', 1, 'An INSERT with two placeholders.', {
      sql: 'INSERT INTO dbo.Student (RollNo, FullName, Semester, DepartmentId) VALUES (@Roll, @Name, 1, 1)',
      objects: r.object('command', 'SqlCommand', 'Ready'),
    });
    const roll: Param = { name: '@Roll', type: 'Int', direction: 'Input', value: String(value) };
    r.step('Add @Roll', 2, 'The roll number is sent as an integer.', { params: [roll] });
    r.step('Add @Name', 3, 'The name is sent as text.', {
      params: [roll, { name: '@Name', type: 'NVarChar(60)', direction: 'Input', value: choice }],
    });
    r.step('Open', 4, 'The connection opens.', { connection: 'Open', objects: r.object('connection', 'SqlConnection', 'Open') });
    if (duplicate) {
      r.step(
        'The database refuses',
        6,
        `Roll number ${value} is already used. The UNIQUE constraint raises error 2627 and the table is unchanged.`,
        { app: 'An error message is shown.', objects: r.object('command', 'SqlCommand', 'Failed') },
        ['SqlException 2627'],
      );
    } else {
      const rows = [...STUDENTS.rows.map((x) => [...x]), [String(value), choice, '1', 'NULL']].sort((a, b) => Number(a[0]) - Number(b[0]));
      r.step(
        'ExecuteNonQuery',
        5,
        'One row is added. Marks were not given, so they are NULL.',
        { database: { ...copy(STUDENTS), rows }, app: 'Saved.', objects: r.object('command', 'SqlCommand', '1 row affected') },
        ['1 row inserted'],
      );
    }
    return r.steps;
  },
  explore: ['Set the roll number to 101 and run again.', 'Check the Marks column of the new row.'],
  mistakes: [
    { title: 'Not checking the returned number', text: 'ExecuteNonQuery tells how many rows changed.' },
    { title: 'Relying only on a check in the form', text: 'The database constraint is the final protection.' },
  ],
  predict: {
    question: 'What does ExecuteNonQuery return after one row is inserted?',
    options: ['The new row', '1', 'The roll number'],
    answer: 1,
    why: 'It returns the number of rows affected.',
  },
};

// ---- 7. UPDATE ----
const update: Scenario = {
  slug: 'update',
  title: 'UPDATE a record',
  short: 'UPDATE',
  summary: 'Change marks, and see how a WHERE clause and a CHECK constraint protect the data.',
  topics: ['c403-u5-t04'],
  supplementary: false,
  objectives: ['Change one row', 'Read the affected-row count'],
  choiceLabel: 'Student',
  choices: [
    { id: '102', label: 'Roll 102' },
    { id: '999', label: 'Roll 999 (does not exist)' },
  ],
  number: { label: 'New marks (0 to 150)', min: 0, max: 150, def: 72 },
  code: ({ choice, value }) => [
    CONNECT,
    'using SqlCommand command = new SqlCommand("UPDATE dbo.Student SET Marks = @Marks WHERE RollNo = @Roll", connection);',
    `command.Parameters.Add("@Marks", SqlDbType.Int).Value = ${value};`,
    `command.Parameters.Add("@Roll", SqlDbType.Int).Value = ${choice};`,
    'connection.Open();',
    'try { Console.WriteLine($"{command.ExecuteNonQuery()} row(s) updated"); }',
    'catch (SqlException ex) { Console.WriteLine($"SqlException {ex.Number}"); }',
  ],
  trace: ({ choice, value }) => {
    const r = recorder(STUDENTS);
    const at = STUDENTS.rows.findIndex((x) => x[0] === choice);
    r.step('Create the connection', 0, 'The connection is closed.', { objects: r.object('connection', 'SqlConnection', 'Closed') });
    r.step('Create the command', 1, 'WHERE limits the change to one roll number.', {
      sql: 'UPDATE dbo.Student SET Marks = @Marks WHERE RollNo = @Roll',
      objects: r.object('command', 'SqlCommand', 'Ready'),
    });
    const marks: Param = { name: '@Marks', type: 'Int', direction: 'Input', value: String(value) };
    r.step('Add @Marks', 2, 'The new marks.', { params: [marks] });
    r.step('Add @Roll', 3, 'The row to change.', {
      params: [marks, { name: '@Roll', type: 'Int', direction: 'Input', value: choice }],
    });
    r.step('Open', 4, 'The connection opens.', { connection: 'Open', objects: r.object('connection', 'SqlConnection', 'Open') });
    if (at < 0) {
      r.step('ExecuteNonQuery', 5, 'No row has that roll number, so nothing changes and no error occurs.', { app: 'Nothing changed.' }, [
        '0 row(s) updated',
      ]);
    } else if (value > 100) {
      r.step(
        'The database refuses',
        6,
        'Marks above 100 break a CHECK constraint. Error 547 is raised and the row keeps its old value.',
        { app: 'An error message is shown.' },
        ['SqlException 547'],
      );
    } else {
      const database = copy(STUDENTS);
      database.rows[at]![3] = money(value);
      r.step('ExecuteNonQuery', 5, 'One row changes.', { database, app: 'Saved.', cursor: at }, ['1 row(s) updated']);
    }
    return r.steps;
  },
  explore: ['Enter 120 marks.', 'Choose roll 999 and read the count.'],
  mistakes: [
    { title: 'Leaving out WHERE', text: 'Every row of the table would change.' },
    { title: 'Treating 0 rows as success', text: 'Tell the user that no record matched.' },
  ],
  predict: {
    question: 'What happens when no row matches the WHERE clause?',
    options: ['An exception', 'ExecuteNonQuery returns 0', 'A new row is added'],
    answer: 1,
    why: 'Updating nothing is not an error.',
  },
};

// ---- 8. DELETE ----
const remove: Scenario = {
  slug: 'delete',
  title: 'DELETE a record',
  short: 'DELETE',
  summary: 'Remove a row by its key and check the count.',
  topics: ['c403-u5-t04'],
  supplementary: false,
  objectives: ['Delete with a WHERE clause', 'Confirm the result'],
  choiceLabel: 'Student',
  choices: [
    { id: '106', label: 'Roll 106' },
    { id: '104', label: 'Roll 104' },
    { id: '999', label: 'Roll 999 (does not exist)' },
  ],
  code: ({ choice }) => [
    CONNECT,
    'using SqlCommand command = new SqlCommand("DELETE FROM dbo.Student WHERE RollNo = @Roll", connection);',
    `command.Parameters.Add("@Roll", SqlDbType.Int).Value = ${choice};`,
    'connection.Open();',
    'Console.WriteLine($"{command.ExecuteNonQuery()} row(s) deleted");',
  ],
  trace: ({ choice }) => {
    const r = recorder(STUDENTS);
    const at = STUDENTS.rows.findIndex((x) => x[0] === choice);
    r.step('Create the connection', 0, 'The connection is closed.', { objects: r.object('connection', 'SqlConnection', 'Closed') });
    r.step('Create the command', 1, 'A real program asks the user to confirm before this runs.', {
      sql: 'DELETE FROM dbo.Student WHERE RollNo = @Roll',
      objects: r.object('command', 'SqlCommand', 'Ready'),
    });
    r.step('Add @Roll', 2, 'The row to remove.', { params: [{ name: '@Roll', type: 'Int', direction: 'Input', value: choice }] });
    r.step('Open', 3, 'The connection opens.', { connection: 'Open', objects: r.object('connection', 'SqlConnection', 'Open') });
    const database = copy(STUDENTS);
    if (at >= 0) database.rows.splice(at, 1);
    r.step(
      'ExecuteNonQuery',
      4,
      at >= 0 ? 'The row is removed from the database.' : 'No row matches, so nothing is removed.',
      { database, app: at >= 0 ? 'Deleted.' : 'Nothing was deleted.' },
      [`${at >= 0 ? 1 : 0} row(s) deleted`],
    );
    return r.steps;
  },
  explore: ['Delete roll 999 and compare the table.'],
  mistakes: [
    { title: 'Deleting without confirmation', text: 'A deleted row is not easily brought back.' },
    { title: 'Ignoring related rows', text: 'A foreign key can refuse the delete.' },
  ],
  predict: {
    question: 'Which clause stops DELETE from removing every row?',
    options: ['ORDER BY', 'WHERE', 'FROM'],
    answer: 1,
    why: 'Without WHERE every row is deleted.',
  },
};

// ---- 9. DataAdapter and DataSet ----
const adapterScenario: Scenario = {
  slug: 'adapter-dataset',
  title: 'DataAdapter and DataSet',
  short: 'DataAdapter',
  summary: 'Change a copy in memory and see when the database changes.',
  topics: ['c403-u5-t06', 'c403-u5-t09'],
  supplementary: false,
  objectives: ['Fill a DataSet', 'Persist changes with Update'],
  choiceLabel: 'After editing the copy',
  choices: [
    { id: 'update', label: 'Call Update' },
    { id: 'no-update', label: 'Do not call Update' },
  ],
  code: ({ choice }) => [
    CONNECT,
    'using SqlDataAdapter adapter = new SqlDataAdapter("SELECT StudentId, FullName, Marks FROM dbo.Student ORDER BY RollNo", connection);',
    'using SqlCommandBuilder builder = new SqlCommandBuilder(adapter);',
    'DataSet school = new DataSet();',
    'adapter.Fill(school, "Student");',
    'school.Tables["Student"]!.Rows[1]["Marks"] = 70m;',
    'Console.WriteLine($"In memory: {school.Tables["Student"]!.Rows[1].RowState}");',
    ...(choice === 'update' ? ['Console.WriteLine($"Rows saved: {adapter.Update(school, "Student")}");'] : []),
    'using SqlCommand check = new SqlCommand("SELECT Marks FROM dbo.Student WHERE RollNo = 102", connection);',
    'connection.Open();',
    'Console.WriteLine($"In the database: {Convert.ToDecimal(check.ExecuteScalar()).ToString("0.00", System.Globalization.CultureInfo.InvariantCulture)}");',
  ],
  trace: ({ choice }) => {
    const r = recorder(STUDENTS);
    const code = adapterScenario.code({ choice, value: 0 });
    const at = (text: string) => code.findIndex((l) => l.includes(text));
    const rows: MemoryRow[] = STUDENTS.rows.map((x) => ({ cells: [x[1]!, x[3]!], state: 'Unchanged' }));
    const memory = (changed: MemoryRow['state'], marks: string) => ({
      name: 'school.Tables["Student"]',
      columns: ['FullName', 'Marks'],
      rows: rows.map((row, i) => (i === 1 ? { cells: [row.cells[0]!, marks], state: changed } : row)),
    });
    r.step('Create the connection', 0, 'The connection stays closed until something needs it.', {
      objects: r.object('connection', 'SqlConnection', 'Closed'),
    });
    r.step('Create the adapter', 1, 'The adapter holds a SELECT command.', {
      sql: 'SELECT StudentId, FullName, Marks FROM dbo.Student ORDER BY RollNo',
      objects: r.object('adapter', 'SqlDataAdapter', 'Ready'),
    });
    r.step('Create the command builder', 2, 'It will generate INSERT, UPDATE and DELETE commands from the SELECT.', {
      objects: r.object('builder', 'SqlCommandBuilder', 'Ready'),
    });
    r.step('Create the DataSet', 3, 'A DataSet can hold several tables.', { objects: r.object('school', 'DataSet', 'No tables') });
    r.step('Fill', 4, 'The connection opens, rows are copied and the connection closes.', {
      objects: r.object('school', 'DataSet', '1 table, 6 rows'),
      memory: memory('Unchanged', '64.00'),
    });
    r.step('Edit a row in memory', 5, 'Only the copy changes. The database still says 64.00.', { memory: memory('Modified', '70.00') });
    r.step('Print the row state', 6, 'RowState remembers that the row was modified.', {}, ['In memory: Modified']);
    let stored = '64.00';
    if (choice === 'update') {
      stored = '70.00';
      const database = copy(STUDENTS);
      database.rows[1]![3] = stored;
      r.step(
        'Update',
        at('adapter.Update'),
        'Update sends the change to the database, then marks the row as Unchanged.',
        { database, sql: 'UPDATE dbo.Student SET … WHERE (original values)', memory: memory('Unchanged', stored) },
        ['Rows saved: 1'],
      );
    }
    r.step('Create a check command', at('SqlCommand check'), 'A separate command reads the stored value.', {
      sql: 'SELECT Marks FROM dbo.Student WHERE RollNo = 102',
      objects: r.object('check', 'SqlCommand', 'Ready'),
    });
    r.step('Open', at('connection.Open'), 'The connection opens for the check.', {
      connection: 'Open',
      objects: r.object('connection', 'SqlConnection', 'Open'),
    });
    r.step(
      'Read the stored value',
      at('In the database'),
      choice === 'update' ? 'The database now holds the new marks.' : 'Without Update the change exists only in memory.',
      { app: 'The stored marks are shown.' },
      [`In the database: ${stored}`],
    );
    return r.steps;
  },
  explore: ['Run both choices and compare the database table with the memory table.'],
  mistakes: [
    { title: 'Expecting an edit to save itself', text: 'Call Update to persist changes.' },
    { title: 'Calling AcceptChanges before Update', text: 'The adapter would then find nothing to save.' },
  ],
  predict: {
    question: 'A row of a filled DataSet is edited and the program ends without Update. What is in the database?',
    options: ['The new value', 'The old value', 'Both values'],
    answer: 1,
    why: 'The DataSet is a disconnected copy.',
  },
};

// ---- 10. DataTable ----
const table: Scenario = {
  slug: 'datatable',
  title: 'Disconnected changes in a DataTable',
  short: 'DataTable',
  summary: 'Add, change and delete rows in memory, then accept or reject the changes.',
  topics: ['c403-u5-t09'],
  supplementary: false,
  objectives: ['Read RowState', 'Tell AcceptChanges from saving'],
  choiceLabel: 'Finally',
  choices: [
    { id: 'reject', label: 'RejectChanges' },
    { id: 'accept', label: 'AcceptChanges' },
  ],
  code: ({ choice }) => [
    CONNECT,
    'using SqlDataAdapter adapter = new SqlDataAdapter("SELECT FullName FROM dbo.Student WHERE Semester = 2 ORDER BY RollNo", connection);',
    'DataTable students = new DataTable();',
    'adapter.Fill(students);',
    'students.Rows.Add("Tara Vyas");',
    'students.Rows[0]["FullName"] = "Neha D.";',
    'students.Rows[1].Delete();',
    'Console.WriteLine($"Changed rows: {students.GetChanges()!.Rows.Count}");',
    choice === 'accept' ? 'students.AcceptChanges();' : 'students.RejectChanges();',
    'foreach (DataRow row in students.Rows) { Console.WriteLine($"{row["FullName"]} ({row.RowState})"); }',
  ],
  trace: ({ choice }) => {
    const r = recorder(STUDENTS);
    const mem = (rows: MemoryRow[]) => ({ name: 'students', columns: ['FullName'], rows });
    const neha: MemoryRow = { cells: ['Neha Desai'], state: 'Unchanged' };
    const kiran: MemoryRow = { cells: ['Kiran Modi'], state: 'Unchanged' };
    const tara: MemoryRow = { cells: ['Tara Vyas'], state: 'Added' };
    const changed: MemoryRow = { cells: ['Neha D.'], state: 'Modified' };
    r.step('Create the connection', 0, 'The connection is closed.', { objects: r.object('connection', 'SqlConnection', 'Closed') });
    r.step('Create the adapter', 1, 'It selects the two students of semester 2.', {
      sql: 'SELECT FullName FROM dbo.Student WHERE Semester = 2 ORDER BY RollNo',
      objects: r.object('adapter', 'SqlDataAdapter', 'Ready'),
    });
    r.step('Create the DataTable', 2, 'An empty table in memory.', {
      memory: mem([]),
      objects: r.object('students', 'DataTable', '0 rows'),
    });
    r.step('Fill', 3, 'Two rows are copied, each Unchanged.', {
      memory: mem([neha, kiran]),
      objects: r.object('students', 'DataTable', '2 rows'),
    });
    r.step('Add a row', 4, 'The new row is marked Added.', { memory: mem([neha, kiran, tara]) });
    r.step('Change a row', 5, 'The changed row is marked Modified.', { memory: mem([changed, kiran, tara]) });
    r.step('Delete a row', 6, 'A deleted row stays, marked Deleted, until changes are accepted.', {
      memory: mem([changed, { ...kiran, state: 'Deleted' }, tara]),
    });
    r.step('Count the changes', 7, 'GetChanges returns the Added, Modified and Deleted rows.', {}, ['Changed rows: 3']);
    const final: MemoryRow[] =
      choice === 'accept'
        ? [
            { cells: ['Neha D.'], state: 'Unchanged' },
            { cells: ['Tara Vyas'], state: 'Unchanged' },
          ]
        : [neha, kiran];
    r.step(
      choice === 'accept' ? 'AcceptChanges' : 'RejectChanges',
      8,
      choice === 'accept'
        ? 'The changes become the current values in memory only. The database was never touched.'
        : 'Every change is undone in memory.',
      { memory: mem(final) },
    );
    r.step(
      'List the rows',
      9,
      'The database table has been the same from start to end.',
      { app: 'The rows are listed.' },
      final.map((x) => `${x.cells[0]} (Unchanged)`),
    );
    return r.steps;
  },
  explore: ['Compare the database table with the memory table after AcceptChanges.'],
  mistakes: [
    { title: 'Thinking AcceptChanges saves', text: 'It only resets the row states in memory.' },
    { title: 'Removing instead of deleting', text: 'Rows.Remove forgets the row, so Update cannot delete it in the database.' },
  ],
  predict: {
    question: 'Which call writes the changes to the database?',
    options: ['AcceptChanges', 'RejectChanges', 'Neither of them'],
    answer: 2,
    why: 'Only a command, for example one run by DataAdapter.Update, changes the database.',
  },
};

// ---- 11. binding ----
const binding: Scenario = {
  slug: 'data-binding',
  title: 'Data binding with a BindingSource',
  short: 'Binding',
  summary: 'See how a grid follows the current position and filter of its data source.',
  topics: ['c403-u5-t10', 'c403-u5-t11', 'c403-u5-t12'],
  supplementary: false,
  objectives: ['Bind a source to a DataTable', 'Explain position and filtering'],
  choiceLabel: 'Operation',
  choices: [
    { id: 'next', label: 'MoveNext twice' },
    { id: 'filter', label: 'Filter to semester 2' },
  ],
  code: ({ choice }) => [
    CONNECT,
    'using SqlDataAdapter adapter = new SqlDataAdapter("SELECT FullName, Semester FROM dbo.Student ORDER BY RollNo", connection);',
    'DataTable students = new DataTable();',
    'adapter.Fill(students);',
    'BindingSource source = new BindingSource { DataSource = students };',
    '// In a form: dataGridView1.DataSource = source;',
    ...(choice === 'next' ? ['source.MoveNext();', 'source.MoveNext();'] : ['source.Filter = "Semester = 2";']),
    'Console.WriteLine($"{source.Position + 1} of {source.Count}: {((DataRowView)source.Current!)["FullName"]}");',
  ],
  trace: ({ choice }) => {
    const r = recorder(STUDENTS);
    const code = binding.code({ choice, value: 0 });
    const all: MemoryRow[] = STUDENTS.rows.map((x) => ({ cells: [x[1]!, x[2]!], state: 'Unchanged' }));
    const mem = (rows: MemoryRow[], name = 'students') => ({ name, columns: ['FullName', 'Semester'], rows });
    r.step('Create the connection', 0, 'The connection is closed.', { objects: r.object('connection', 'SqlConnection', 'Closed') });
    r.step('Create the adapter', 1, 'It selects names and semesters.', {
      sql: 'SELECT FullName, Semester FROM dbo.Student ORDER BY RollNo',
      objects: r.object('adapter', 'SqlDataAdapter', 'Ready'),
    });
    r.step('Create the DataTable', 2, 'An empty table.', { memory: mem([]), objects: r.object('students', 'DataTable', '0 rows') });
    r.step('Fill', 3, 'Six rows are copied.', { memory: mem(all), objects: r.object('students', 'DataTable', '6 rows') });
    r.step('Bind', 4, 'The BindingSource stands between the data and the controls and keeps a current position.', {
      objects: r.object('source', 'BindingSource', 'Position 1 of 6'),
      app: 'A bound grid would show six rows with the first selected.',
    });
    if (choice === 'next') {
      r.step('MoveNext', code.indexOf('source.MoveNext();'), 'The current row becomes the second.', {
        objects: r.object('source', 'BindingSource', 'Position 2 of 6'),
      });
      r.step('MoveNext', code.lastIndexOf('source.MoveNext();'), 'The current row becomes the third.', {
        objects: r.object('source', 'BindingSource', 'Position 3 of 6'),
        app: 'The grid and bound text boxes show the third student.',
      });
    } else {
      r.step('Filter', 6, 'Only rows that match are visible. The other rows are still in the table.', {
        objects: r.object('source', 'BindingSource', 'Position 1 of 2'),
        memory: mem(
          all.filter((x) => x.cells[1] === '2'),
          'source view (filtered)',
        ),
        app: 'The grid shows two rows.',
      });
    }
    r.step('Print the current row', code.length - 1, 'Current is a DataRowView of the current position.', {}, [
      choice === 'next' ? '3 of 6: Neha Desai' : '1 of 2: Neha Desai',
    ]);
    return r.steps;
  },
  explore: ['Compare the row count before and after filtering.'],
  mistakes: [
    { title: 'Keeping a separate row index', text: 'Ask the BindingSource for its Position and Current.' },
    { title: 'Expecting Filter to query the database', text: 'It filters rows already in memory.' },
  ],
  predict: {
    question: 'What does setting BindingSource.Filter change?',
    options: ['Rows in the database', 'Which loaded rows are shown', 'The connection state'],
    answer: 1,
    why: 'Filtering happens in memory.',
  },
};

// ---- 12. transaction ----
const transaction: Scenario = {
  slug: 'transaction',
  title: 'Transaction: commit and rollback',
  short: 'Transaction',
  summary: 'Move money between two practice accounts so that both changes happen or neither does.',
  topics: ['c403-u5-t03', 'c403-u5-t04'],
  supplementary: true,
  objectives: ['Commit a transaction', 'See rollback restore the earlier state'],
  choiceLabel: 'Between the two updates',
  choices: [
    { id: 'ok', label: 'Nothing goes wrong' },
    { id: 'fail', label: 'A failure occurs' },
  ],
  number: { label: 'Amount (1 to 1000)', min: 1, max: 1000, def: 100 },
  code: ({ choice, value }) => [
    CONNECT,
    'connection.Open();',
    'using SqlTransaction transaction = connection.BeginTransaction();',
    'try',
    '{',
    `    new SqlCommand("UPDATE dbo.Account SET Balance = Balance + ${value} WHERE AccountId = 2", connection, transaction).ExecuteNonQuery();`,
    ...(choice === 'fail' ? ['    throw new InvalidOperationException("Something failed.");'] : []),
    `    new SqlCommand("UPDATE dbo.Account SET Balance = Balance - ${value} WHERE AccountId = 1", connection, transaction).ExecuteNonQuery();`,
    '    transaction.Commit();',
    '    Console.WriteLine("Committed");',
    '}',
    'catch (Exception ex) when (ex is SqlException || ex is InvalidOperationException)',
    '{',
    '    transaction.Rollback();',
    '    Console.WriteLine("Rolled back");',
    '}',
  ],
  trace: ({ choice, value }) => {
    const r = recorder(ACCOUNTS);
    const code = transaction.code({ choice, value });
    const at = (text: string) => code.findIndex((l) => l.includes(text));
    const balances = (first: number, second: number): Table => ({
      ...copy(ACCOUNTS),
      rows: [
        ['1', money(first)],
        ['2', money(second)],
      ],
    });
    r.step('Create the connection', 0, 'The connection is closed.', { objects: r.object('connection', 'SqlConnection', 'Closed') });
    r.step('Open', 1, 'The connection opens.', { connection: 'Open', objects: r.object('connection', 'SqlConnection', 'Open') });
    r.step('Begin the transaction', 2, 'Changes from now on are provisional.', {
      objects: r.object('transaction', 'SqlTransaction', 'Active'),
    });
    r.step('Add to account 2', at('+ '), 'This change is visible inside the transaction but not yet permanent.', {
      sql: `UPDATE dbo.Account SET Balance = Balance + ${value} WHERE AccountId = 2`,
      database: balances(500, value),
    });
    const overdraft = value > 500;
    if (choice === 'fail' || overdraft) {
      const failLine = choice === 'fail' ? at('throw') : at('- ');
      r.step(
        choice === 'fail' ? 'A failure occurs' : 'The database refuses',
        failLine,
        choice === 'fail'
          ? 'An exception is raised before the second update.'
          : 'Account 1 would become negative. A CHECK constraint raises an error.',
        choice === 'fail' ? {} : { sql: `UPDATE dbo.Account SET Balance = Balance - ${value} WHERE AccountId = 1` },
      );
      r.step(
        'Rollback',
        at('Rollback'),
        'Both balances are exactly as they were before the transaction began.',
        { database: balances(500, 0), objects: r.object('transaction', 'SqlTransaction', 'Rolled back'), app: 'Nothing was transferred.' },
        ['Rolled back'],
      );
    } else {
      r.step('Subtract from account 1', at('- '), 'Both changes are made, still provisionally.', {
        sql: `UPDATE dbo.Account SET Balance = Balance - ${value} WHERE AccountId = 1`,
        database: balances(500 - value, value),
      });
      r.step(
        'Commit',
        at('Commit()'),
        'The two changes become permanent together.',
        { objects: r.object('transaction', 'SqlTransaction', 'Committed'), app: 'The transfer is complete.' },
        ['Committed'],
      );
    }
    return r.steps;
  },
  explore: ['Choose A failure occurs.', 'Try an amount of 600.'],
  mistakes: [
    { title: 'Forgetting the transaction argument', text: 'A command on a connection with a transaction must be given it.' },
    { title: 'Catching errors without Rollback', text: 'Roll back, or let the using declaration dispose the uncommitted transaction.' },
  ],
  predict: {
    question: 'The first update ran and then a failure caused Rollback. What is the balance of account 2?',
    options: ['The increased balance', 'The balance before the transaction', 'Zero for every account'],
    answer: 1,
    why: 'Rollback undoes every change of the transaction.',
  },
};

// ---- 13. stored procedure ----
const procedure: Scenario = {
  slug: 'stored-procedure',
  title: 'Calling a stored procedure',
  short: 'Procedure',
  summary: 'Pass an input, and receive an output parameter and a return value.',
  topics: ['c403-u5-t13'],
  supplementary: false,
  objectives: ['Set CommandType.StoredProcedure', 'Read output and return values'],
  choiceLabel: 'Department',
  choices: [
    { id: '1', label: 'Department 1' },
    { id: '9', label: 'Department 9 (does not exist)' },
  ],
  code: ({ choice }) => [
    CONNECT,
    'using SqlCommand command = new SqlCommand("dbo.usp_DepartmentCount", connection) { CommandType = CommandType.StoredProcedure };',
    `command.Parameters.Add("@DepartmentId", SqlDbType.Int).Value = ${choice};`,
    'SqlParameter total = command.Parameters.Add("@Total", SqlDbType.Int);',
    'total.Direction = ParameterDirection.Output;',
    'SqlParameter status = command.Parameters.Add("@Return", SqlDbType.Int);',
    'status.Direction = ParameterDirection.ReturnValue;',
    'connection.Open();',
    'command.ExecuteNonQuery();',
    'Console.WriteLine($"Total {total.Value}, return value {status.Value}");',
  ],
  trace: ({ choice }) => {
    const r = recorder(STUDENTS);
    const total = choice === '1' ? '2' : '0';
    const status = choice === '1' ? '0' : '1';
    const input: Param = { name: '@DepartmentId', type: 'Int', direction: 'Input', value: choice };
    const out = (v: string): Param => ({ name: '@Total', type: 'Int', direction: 'Output', value: v });
    const ret = (v: string): Param => ({ name: '@Return', type: 'Int', direction: 'ReturnValue', value: v });
    r.step('Create the connection', 0, 'The connection is closed.', { objects: r.object('connection', 'SqlConnection', 'Closed') });
    r.step('Create the command', 1, 'The command text is the name of the procedure.', {
      sql: 'EXEC dbo.usp_DepartmentCount',
      objects: r.object('command', 'SqlCommand', 'StoredProcedure'),
    });
    r.step('Add the input', 2, 'The department to count.', { params: [input] });
    r.step('Add the output', 3, 'A place for the answer.', { params: [input, out('(not yet)')] });
    r.step('Set its direction', 4, 'Output parameters are filled by the procedure.');
    r.step('Add the return value', 5, 'A procedure can also return a status number.', {
      params: [input, out('(not yet)'), ret('(not yet)')],
    });
    r.step('Set its direction', 6, 'ReturnValue receives the RETURN statement of the procedure.');
    r.step('Open', 7, 'The connection opens.', { connection: 'Open', objects: r.object('connection', 'SqlConnection', 'Open') });
    r.step('Execute', 8, 'The procedure runs on the server and fills both values.', {
      params: [input, out(total), ret(status)],
      app: 'The procedure has finished.',
    });
    r.step('Read the values', 9, 'The values are read after execution.', {}, [`Total ${total}, return value ${status}`]);
    return r.steps;
  },
  explore: ['Choose the department that does not exist and compare the return value.'],
  mistakes: [
    { title: 'Leaving CommandType as Text', text: 'The provider would treat the name as an SQL statement.' },
    { title: 'Reading an output before executing', text: 'It has no value until the procedure has run.' },
  ],
  predict: {
    question: 'Which property tells the command that its text is a procedure name?',
    options: ['CommandTimeout', 'CommandType', 'Connection'],
    answer: 1,
    why: 'CommandType.StoredProcedure does this.',
  },
};

// ---- 14. errors ----
const ERRORS: Record<string, { sql: string; number: string; meaning: string }> = {
  duplicate: {
    sql: "INSERT INTO dbo.Department VALUES (1, N'Again')",
    number: '2627',
    meaning: 'A primary key or unique value is repeated.',
  },
  check: {
    sql: 'UPDATE dbo.Student SET Marks = 500 WHERE RollNo = 101',
    number: '547',
    meaning: 'A CHECK or foreign key constraint is broken.',
  },
  table: { sql: 'SELECT * FROM dbo.NoSuchTable', number: '208', meaning: 'The object name is not known.' },
};
const errors: Scenario = {
  slug: 'exceptions',
  title: 'Database errors and exception handling',
  short: 'Errors',
  summary: 'Catch SqlException and use its number.',
  topics: ['c403-u5-t07'],
  supplementary: true,
  objectives: ['Catch SqlException', 'Act on the error number'],
  choiceLabel: 'Cause of the error',
  choices: [
    { id: 'duplicate', label: 'Repeated key' },
    { id: 'check', label: 'Broken rule' },
    { id: 'table', label: 'Missing table' },
  ],
  code: ({ choice }) => [
    'try',
    '{',
    `    ${CONNECT}`,
    `    using SqlCommand command = new SqlCommand("${ERRORS[choice]!.sql}", connection);`,
    '    connection.Open();',
    '    command.ExecuteNonQuery();',
    '    Console.WriteLine("No error");',
    '}',
    'catch (SqlException ex)',
    '{',
    '    Console.WriteLine($"SqlException {ex.Number}");',
    '}',
    'Console.WriteLine("The program continues");',
  ],
  trace: ({ choice }) => {
    const r = recorder(STUDENTS);
    const e = ERRORS[choice]!;
    r.step('Enter the try block', 0, 'Errors raised inside can be handled.');
    r.step('Create the connection', 2, 'The connection is closed.', { objects: r.object('connection', 'SqlConnection', 'Closed') });
    r.step('Create the command', 3, 'A statement that will fail, fixed by the programmer.', {
      sql: e.sql,
      objects: r.object('command', 'SqlCommand', 'Ready'),
    });
    r.step('Open', 4, 'The connection opens.', { connection: 'Open', objects: r.object('connection', 'SqlConnection', 'Open') });
    r.step('Execute fails', 5, `${e.meaning} The server reports error ${e.number}.`, {
      objects: r.object('command', 'SqlCommand', 'Failed'),
    });
    r.step('The using declaration closes', 7, 'Leaving the block disposes the command and the connection.', {
      connection: 'Closed',
      objects: r.object('connection', 'SqlConnection', 'Disposed'),
    });
    r.step('Catch', 10, 'The handler receives the SqlException.', { app: 'A helpful message is shown.' }, [`SqlException ${e.number}`]);
    r.step('Continue', 12, 'The program carries on and the data is unchanged.', {}, ['The program continues']);
    return r.steps;
  },
  explore: ['Compare the three error numbers.'],
  mistakes: [
    { title: 'An empty catch block', text: 'The user is left guessing and the fault is hidden.' },
    { title: 'Showing raw server messages to everyone', text: 'They can reveal names of tables and servers.' },
  ],
  predict: {
    question: 'Which property of SqlException is safest to test in code?',
    options: ['Message', 'Number', 'StackTrace'],
    answer: 1,
    why: 'Message text depends on language and version; the number does not.',
  },
};

// ---- 15. injection ----
export const TYPED: Record<string, { text: string; unsafeRows: number | null }> = {
  plain: { text: 'Asha Patel', unsafeRows: 1 },
  attack: { text: "' OR '1'='1", unsafeRows: 6 },
  quote: { text: "D'Costa", unsafeRows: null },
};
/** What string concatenation would build. It is displayed to explain the risk and is never run by the lab. */
export const unsafeSql = (typed: string): string => `SELECT FullName FROM dbo.Student WHERE FullName = '${typed}'`;
const injection: Scenario = {
  slug: 'sql-injection',
  title: 'Preventing SQL injection',
  short: 'Injection',
  summary: 'Compare joining text into SQL with sending it as a parameter.',
  topics: ['c403-u5-t04'],
  supplementary: true,
  objectives: ['Recognise the danger of concatenation', 'Use parameters for every typed value'],
  choiceLabel: 'What a user types in the name box (harmless examples)',
  choices: [
    { id: 'plain', label: 'Asha Patel' },
    { id: 'attack', label: "' OR '1'='1" },
    { id: 'quote', label: "D'Costa" },
  ],
  code: ({ choice }) => [
    `string typed = ${JSON.stringify(TYPED[choice]!.text)};`,
    '// NEVER: "... WHERE FullName = \'" + typed + "\'"   (the typed text would become part of the SQL)',
    CONNECT,
    'using SqlCommand command = new SqlCommand("SELECT COUNT(*) FROM dbo.Student WHERE FullName = @Name", connection);',
    'command.Parameters.Add("@Name", SqlDbType.NVarChar, 60).Value = typed;',
    'connection.Open();',
    'Console.WriteLine($"Matching students: {command.ExecuteScalar()}");',
  ],
  trace: ({ choice }) => {
    const r = recorder(STUDENTS);
    const t = TYPED[choice]!;
    const found = t.text === 'Asha Patel' ? 1 : 0;
    r.step('A user types', 0, 'Treat everything a user types as unknown.', { app: `The name box holds: ${t.text}` });
    r.step(
      'What concatenation would build (not run)',
      1,
      t.unsafeRows === null
        ? 'The apostrophe ends the string early: the server would report a syntax error.'
        : t.unsafeRows > 1
          ? `The condition is now always true: all ${t.unsafeRows} names would be returned.`
          : 'With ordinary text it seems to work, which is why the fault is often missed.',
      { sql: unsafeSql(t.text) },
    );
    r.step('Create the connection', 2, 'Now the safe way.', { objects: r.object('connection', 'SqlConnection', 'Closed'), sql: '' });
    r.step('Create the command', 3, 'The SQL contains a placeholder and no user text.', {
      sql: 'SELECT COUNT(*) FROM dbo.Student WHERE FullName = @Name',
      objects: r.object('command', 'SqlCommand', 'Ready'),
    });
    r.step('Add the parameter', 4, 'The typed text is a value only. It is never read as SQL.', {
      params: [{ name: '@Name', type: 'NVarChar(60)', direction: 'Input', value: t.text }],
    });
    r.step('Open', 5, 'The connection opens.', { connection: 'Open', objects: r.object('connection', 'SqlConnection', 'Open') });
    r.step(
      'ExecuteScalar',
      6,
      found ? 'One student has exactly this name.' : 'No student is called this, so the count is 0.',
      { app: 'The count is shown.' },
      [`Matching students: ${found}`],
    );
    return r.steps;
  },
  explore: ['Run all three examples and read the SQL panel at step 3.'],
  mistakes: [
    { title: 'Removing quotes by hand', text: 'Filtering characters is fragile. Parameters solve the problem.' },
    { title: 'Parameters only for passwords', text: 'Use them for every value, including searches and numbers typed as text.' },
  ],
  predict: {
    question: "Why does the parameterized query find 0 students for ' OR '1'='1?",
    options: ['The quotes are deleted', 'The whole text is compared as a name', 'The server blocks the user'],
    answer: 1,
    why: 'A parameter value is data. It is not parsed as SQL.',
  },
};

export const SCENARIOS: Scenario[] = [
  architecture,
  connectionScenario,
  select,
  parameters,
  reader,
  insert,
  update,
  remove,
  adapterScenario,
  table,
  binding,
  transaction,
  procedure,
  errors,
  injection,
];

export const scenario = (slug: string): Scenario => {
  const found = SCENARIOS.find((s) => s.slug === slug);
  if (!found) throw new Error(`Unknown L10 scenario ${slug}`);
  return found;
};

/** A choice and number the scenario accepts; anything else falls back to the default. */
export function cleanInput(s: Scenario, choice: string, value: number): Input {
  return {
    choice: s.choices.some((c) => c.id === choice) ? choice : s.choices[0]!.id,
    value: s.number ? bounded(s.number, value) : 0,
  };
}

export const traceCriterion = (slug: string): string => `${slug}:trace`;
export const predictCriterion = (slug: string): string => `${slug}:predict`;
export const L10_REQUIRED: string[] = SCENARIOS.flatMap((s) => [traceCriterion(s.slug), predictCriterion(s.slug)]);
export const L10_CRITERIA: Record<string, { id: string; label: string }[]> = Object.fromEntries(
  SCENARIOS.map((s) => [
    s.slug,
    [
      { id: traceCriterion(s.slug), label: 'Follow the timeline to its last step' },
      { id: predictCriterion(s.slug), label: 'Answer the prediction question correctly' },
    ],
  ]),
);
