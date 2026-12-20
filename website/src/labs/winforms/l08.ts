/** Lab L08 WinForms Control Explorer: one demonstration for each official Unit 3 topic. */
import { literal, P, type Act, type Change, type Scenario, type Values } from './model.ts';

const B = (v: unknown) => (v ? 'True' : 'False');
const usable = (v: Values) => v.Enabled !== false && v.Visible !== false;
/** Events that write a result line: text in the model and the same statement in C#. */
function handlers(map: Record<string, { say: (v: Values) => string; cs: string }>) {
  return {
    handler: (e: string, v: Values) => map[e]?.say(v) ?? null,
    handlerCs: (e: string) => map[e]?.cs ?? null,
  };
}
const out = (expr: string) => `lblResult.Text = ${expr};`;
const events = (names: string, args: Record<string, string> = {}) =>
  Object.fromEntries(names.split(' ').map((n) => [n, args[n] ?? 'EventArgs']));
const create = (type: string) => [`{c} = new ${type}();`, `{c}.Location = new Point(20, 20);`, 'Controls.Add({c});'];
const clickAct = (label: string, cs = '{c}.PerformClick();', run?: (v: Values) => Change): Act => ({
  id: 'click',
  label,
  run: run ?? ((v) => (usable(v) ? { events: [{ event: 'Click' }] } : {})),
  cs: (v) => (usable(v) ? cs : '// a disabled or hidden control cannot be clicked'),
});
const mouse = (x: number, y: number) => `Kit.Mouse({c}, ${x}, ${y});`;
const items = (v: Values) => String(v.Items).split('|').filter(Boolean);

/** Items the student added and the present selection, for the generated code. */
const restoreList = (v: Values, initial: number) => [
  ...items(v)
    .slice(initial)
    .map((x) => `{c}.Items.Add(${literal(x)});`),
  ...(Number(v.SelectedIndex) >= 0 ? [`{c}.SelectedIndex = ${v.SelectedIndex};`] : []),
];
const listReads = { SelectedIndex: '{c}.SelectedIndex', Items: 'string.Join("|", {c}.Items.Cast<object>())' };

const listActions = (typedLabel: string): Act[] => [
  {
    id: 'select',
    label: 'Select an item',
    choices: items,
    run: (v, a) => {
      const i = items(v).indexOf(a);
      return i < 0 || i === v.SelectedIndex || !usable(v)
        ? {}
        : { values: { SelectedIndex: i }, events: [{ event: 'SelectedIndexChanged' }] };
    },
    cs: (v, a) => (usable(v) ? `{c}.SelectedIndex = {c}.Items.IndexOf(${literal(a)});` : '// not usable'),
  },
  {
    id: 'add',
    label: typedLabel,
    typed: true,
    run: (v, a) => (!a.trim() || a.includes('|') || items(v).length >= 8 ? {} : { values: { Items: [...items(v), a].join('|') } }),
    cs: (v, a) => (!a.trim() || a.includes('|') || items(v).length >= 8 ? '' : `{c}.Items.Add(${literal(a)});`),
  },
];

export const L08: Scenario[] = [
  {
    slug: 'form',
    topic: 'c403-u3-t01',
    control: { name: 'this', type: 'Form' },
    preview: 'form',
    props: [
      { ...P.text('Student Portal'), cs: '{c}.Text = {v};' },
      {
        ...P.int('Width', 300, 200, 420, 'SizeChanged'),
        label: 'ClientSize width',
        cs: '{c}.ClientSize = new Size({v}, {c}.ClientSize.Height);',
        read: '{c}.ClientSize.Width',
      },
      P.back(),
    ],
    actions: [
      {
        id: 'click',
        label: 'Click the empty form',
        run: () => ({ events: [{ event: 'Click' }] }),
        cs: () => 'Kit.Mouse(Kit.Form, 150, 60);',
      },
      { id: 'close', label: 'Try to close the window', run: () => ({ events: [{ event: 'FormClosing' }] }), cs: () => '{c}.Close();' },
    ],
    events: events('Click TextChanged SizeChanged BackColorChanged FormClosing', { FormClosing: 'FormClosingEventArgs' }),
    handler: (e) => (e === 'Click' ? 'The form was clicked' : e === 'FormClosing' ? 'Closing cancelled' : null),
    handlerCs: (e) =>
      e === 'Click' ? out('"The form was clicked"') : e === 'FormClosing' ? `e.Cancel = true;\n${out('"Closing cancelled"')}` : null,
    setup: ['{c}.ClientSize = new Size(300, 180);'],
    checks: [
      ['act:click', 'set:Text=Office', 'set:Text=Office'],
      ['set:Width=380', 'set:BackColor=LightYellow'],
      ['act:close', 'act:click'],
    ],
    explanation:
      'The form is itself an object of a class that inherits from Form. Setting a property changes the window at once and may raise a Changed event. Here the FormClosing handler cancels closing with e.Cancel = true.',
    explore: ['Change Text and watch the title bar and TextChanged.', 'Try to close the window and read the FormClosing entry.'],
    mistakes: [
      { title: 'Forgetting e.Cancel', text: 'Showing a warning in FormClosing without setting e.Cancel lets the form close anyway.' },
    ],
    predict: {
      question: 'You set Text to the value it already has. Is TextChanged raised?',
      options: ['Yes', 'No'],
      answer: 1,
      why: 'The text did not change, so no TextChanged event occurs.',
    },
  },
  {
    slug: 'textbox',
    topic: 'c403-u3-t02',
    control: { name: 'txtName', type: 'TextBox' },
    preview: 'textbox',
    props: [
      P.text('Asha', 40),
      P.int('MaxLength', 12, 1, 40),
      P.bool('ReadOnly', false, 'ReadOnlyChanged'),
      P.bool('UseSystemPasswordChar', false),
      P.enabled(),
      P.visible(),
    ],
    actions: [
      {
        id: 'type',
        label: 'Type at the end',
        typed: true,
        run: (v, a) => {
          if (!usable(v)) return {};
          let text = String(v.Text);
          const fired = [];
          for (const c of a) {
            fired.push({ event: 'KeyPress' });
            if (!v.ReadOnly && text.length < Number(v.MaxLength)) {
              text += c;
              fired.push({ event: 'TextChanged' });
            }
          }
          return { values: { Text: text }, events: fired };
        },
        cs: (v, a) => (usable(v) ? `{c}.Select({c}.TextLength, 0);\nKit.Type({c}, ${literal(a)});` : '// not usable'),
      },
    ],
    events: events('KeyPress TextChanged EnabledChanged VisibleChanged ReadOnlyChanged', { KeyPress: 'KeyPressEventArgs' }),
    ...handlers({ TextChanged: { say: (v) => `Length: ${String(v.Text).length}`, cs: out('"Length: " + {c}.TextLength') } }),
    setup: create('TextBox'),
    checks: [
      ['act:type= Rao', 'set:Text=Ravi'],
      ['set:MaxLength=6', 'act:type=abcdef'],
      ['set:ReadOnly=true', 'act:type=x', 'set:Text=Set by code'],
      ['set:Enabled=false', 'act:type=z'],
    ],
    explanation:
      'Typing raises KeyPress for each character and then TextChanged if the text really changed. ReadOnly and MaxLength limit typing, but code can still assign Text.',
    explore: ['Set MaxLength to 5 and type a long word.', 'Make the box ReadOnly and compare typing with setting Text.'],
    mistakes: [{ title: 'Treating Text as a number', text: 'Text is a string. Convert it with int.TryParse before calculating.' }],
    predict: {
      question: 'MaxLength is 6 and the box is empty. Can code assign a 10 character string to Text?',
      options: ['No, it is cut to 6', 'Yes, MaxLength limits only what the user types'],
      answer: 1,
      why: 'MaxLength restricts typing and pasting, not assignment by code.',
    },
  },
  {
    slug: 'label',
    topic: 'c403-u3-t03',
    control: { name: 'lblTitle', type: 'Label' },
    preview: 'label',
    props: [P.text('Library card'), P.fontSize(), P.fore(), P.back(), P.visible()],
    actions: [],
    events: events('TextChanged FontChanged ForeColorChanged BackColorChanged VisibleChanged'),
    ...handlers({ TextChanged: { say: (v) => `Label shows: ${v.Text}`, cs: out('"Label shows: " + {c}.Text') } }),
    setup: [...create('Label'), '{c}.AutoSize = true;'],
    checks: [
      ['set:Text=Fees paid', 'set:FontSize=14', 'set:ForeColor=DarkRed'],
      ['set:BackColor=LightBlue', 'set:Visible=false', 'set:Visible=true'],
    ],
    explanation:
      'A label shows read-only text. Its appearance is controlled by Font, ForeColor and BackColor, and AutoSize makes it grow with its text.',
    explore: ['Increase the font size.', 'Hide the label and show it again.'],
    mistakes: [{ title: 'Using a label for input', text: 'A label cannot be typed into. Use a TextBox.' }],
    predict: {
      question: 'Which event follows a change of ForeColor?',
      options: ['Paint only', 'ForeColorChanged', 'Click'],
      answer: 1,
      why: 'The control raises ForeColorChanged.',
    },
  },
  {
    slug: 'button',
    topic: 'c403-u3-t04',
    control: { name: 'btnSave', type: 'Button' },
    preview: 'button',
    props: [P.text('Save'), P.enabled(), P.visible(), P.width(90), P.left(20), P.top(20), P.fore(), P.back(), P.fontSize()],
    actions: [clickAct('Click the button')],
    events: events(
      'Click TextChanged EnabledChanged VisibleChanged SizeChanged LocationChanged ForeColorChanged BackColorChanged FontChanged',
    ),
    ...handlers({ Click: { say: (v) => `Clicked: ${v.Text}`, cs: out('"Clicked: " + {c}.Text') } }),
    setup: create('Button'),
    checks: [
      ['act:click', 'set:Text=Submit', 'act:click'],
      ['set:Enabled=false', 'act:click', 'set:Enabled=true', 'act:click'],
      ['set:Width=160', 'set:Left=50', 'set:Top=40', 'set:Visible=false', 'act:click'],
    ],
    explanation:
      'Click is the main event of a button. A disabled or hidden button raises no Click. Changing a property raises the matching Changed event.',
    explore: ['Disable the button and try to click it.', 'Move and resize it and read the event log.'],
    mistakes: [{ title: 'No handler attached', text: 'Without += the handler method is never called.' }],
    predict: {
      question: 'The button has Enabled = false. What happens when the user clicks it?',
      options: ['Click is raised', 'Nothing: no Click event', 'An exception'],
      answer: 1,
      why: 'A disabled control does not react to the mouse.',
    },
  },
  {
    slug: 'listbox',
    topic: 'c403-u3-t05',
    control: { name: 'lstSubjects', type: 'ListBox' },
    preview: 'listbox',
    props: [P.enabled(), P.visible(), P.width(160)],
    runtime: { Items: 'C#|DBMS|Java', SelectedIndex: -1 },
    restore: (v) => restoreList(v, 3),
    reads: listReads,
    actions: listActions('Add an item'),
    events: events('SelectedIndexChanged EnabledChanged VisibleChanged SizeChanged'),
    ...handlers({
      SelectedIndexChanged: {
        say: (v) => `Selected: ${items(v)[Number(v.SelectedIndex)] ?? '(none)'}`,
        cs: out('"Selected: " + ({c}.SelectedItem ?? "(none)")'),
      },
    }),
    setup: [...create('ListBox'), '{c}.Items.AddRange(new object[] { "C#", "DBMS", "Java" });'],
    checks: [
      ['act:select=DBMS', 'act:select=DBMS', 'act:select=Java'],
      ['act:add=Networks', 'act:select=Networks'],
      ['set:Enabled=false', 'act:select=C#'],
    ],
    explanation:
      'Items are numbered from 0 and SelectedIndex is -1 while nothing is selected. SelectedIndexChanged is raised only when the selection really changes.',
    explore: ['Select the same item twice.', 'Add an item and select it.'],
    mistakes: [{ title: 'Using SelectedItem without a check', text: 'It is null when nothing is selected.' }],
    predict: {
      question: 'What is SelectedIndex when the third item is selected?',
      options: ['3', '2', '-1'],
      answer: 1,
      why: 'Indexes start at 0, so the third item has index 2.',
    },
  },
  {
    slug: 'combobox',
    topic: 'c403-u3-t06',
    control: { name: 'cboCourse', type: 'ComboBox' },
    preview: 'combobox',
    props: [
      P.choice('DropDownStyle', 'DropDownList', ['DropDown', 'DropDownList'], undefined, '{c}.DropDownStyle = ComboBoxStyle.{v};'),
      P.enabled(),
      P.width(160),
    ],
    runtime: { Items: 'B.Sc.|M.Sc.|BCA', SelectedIndex: -1 },
    restore: (v) => restoreList(v, 3),
    reads: listReads,
    // Changing the style rebuilds the control, which raises SizeChanged twice before DropDownStyleChanged.
    cascade: (name) =>
      name === 'DropDownStyle' ? { events: [{ event: 'SizeChanged' }, { event: 'SizeChanged' }, { event: 'DropDownStyleChanged' }] } : {},
    actions: listActions('Add a choice'),
    events: events('SelectedIndexChanged DropDownStyleChanged EnabledChanged SizeChanged'),
    ...handlers({
      SelectedIndexChanged: {
        say: (v) => `Course: ${items(v)[Number(v.SelectedIndex)] ?? '(none)'}`,
        cs: out('"Course: " + ({c}.SelectedItem ?? "(none)")'),
      },
    }),
    setup: [...create('ComboBox'), '{c}.Items.AddRange(new object[] { "B.Sc.", "M.Sc.", "BCA" });'],
    checks: [
      ['act:select=M.Sc.', 'act:select=M.Sc.', 'act:add=MCA', 'act:select=MCA'],
      ['set:DropDownStyle=DropDown', 'act:select=BCA', 'set:Width=200', 'set:DropDownStyle=DropDownList'],
    ],
    explanation:
      'A combo box shows one choice and opens a list on demand. DropDownList allows only listed values; DropDown also allows typing.',
    explore: ['Switch DropDownStyle.', 'Add a new course and choose it.'],
    mistakes: [{ title: 'Assuming a valid choice', text: 'With DropDown style the text may not be one of the items.' }],
    predict: {
      question: 'Which DropDownStyle stops the user from typing a new value?',
      options: ['DropDown', 'DropDownList'],
      answer: 1,
      why: 'DropDownList allows selection only.',
    },
  },
  {
    slug: 'checkbox',
    topic: 'c403-u3-t07',
    control: { name: 'chkHostel', type: 'CheckBox' },
    preview: 'checkbox',
    props: [P.text('Needs hostel'), P.bool('Checked', false, 'CheckedChanged'), P.enabled()],
    actions: [
      clickAct('Click the check box', mouse(7, 7), (v) =>
        usable(v) ? { values: { Checked: !v.Checked }, events: [{ event: 'CheckedChanged' }, { event: 'Click' }] } : {},
      ),
    ],
    events: events('CheckedChanged Click TextChanged EnabledChanged'),
    ...handlers({ CheckedChanged: { say: (v) => `Checked: ${B(v.Checked)}`, cs: out('"Checked: " + {c}.Checked') } }),
    setup: [...create('CheckBox'), '{c}.AutoSize = true;'],
    checks: [
      ['act:click', 'act:click', 'set:Checked=true', 'set:Checked=true'],
      ['set:Enabled=false', 'act:click', 'set:Text=Hostel'],
    ],
    explanation:
      'A click toggles Checked, raising CheckedChanged and then Click. Setting Checked in code raises CheckedChanged but not Click.',
    explore: ['Compare a click with setting Checked in the inspector.'],
    mistakes: [{ title: 'Using Click for the value', text: 'Code can change Checked without a click. Handle CheckedChanged.' }],
    predict: {
      question: 'Code sets Checked from false to true. Which event is raised?',
      options: ['Click', 'CheckedChanged', 'Both'],
      answer: 1,
      why: 'Only the value changed; the user did not click.',
    },
  },
  {
    slug: 'picturebox',
    topic: 'c403-u3-t08',
    control: { name: 'picPhoto', type: 'PictureBox' },
    preview: 'picturebox',
    props: [
      P.choice(
        'SizeMode',
        'Zoom',
        ['Normal', 'StretchImage', 'CenterImage', 'Zoom'],
        'SizeModeChanged',
        '{c}.SizeMode = PictureBoxSizeMode.{v};',
      ),
      P.width(160),
      P.visible(),
    ],
    actions: [clickAct('Click the picture', mouse(10, 10))],
    events: events('Click SizeModeChanged SizeChanged VisibleChanged'),
    ...handlers({ Click: { say: (v) => `Picture clicked (${v.SizeMode})`, cs: out('"Picture clicked (" + {c}.SizeMode + ")"') } }),
    setup: [
      ...create('PictureBox'),
      '{c}.Size = new Size(160, 100);',
      '{c}.BorderStyle = BorderStyle.FixedSingle;',
      '{c}.Image = new Bitmap(60, 40);',
    ],
    checks: [
      ['act:click', 'set:SizeMode=StretchImage', 'act:click'],
      ['set:SizeMode=Normal', 'set:Width=220', 'set:Visible=false', 'act:click'],
    ],
    explanation: 'SizeMode decides how the same image is fitted into the box. The picture here is a drawing made for the lab.',
    explore: ['Try each SizeMode and compare the shape of the drawing.'],
    mistakes: [{ title: 'Stretching photographs', text: 'StretchImage distorts the shape; Zoom keeps it.' }],
    predict: {
      question: 'Which SizeMode fits the whole image and keeps its shape?',
      options: ['StretchImage', 'Zoom', 'Normal'],
      answer: 1,
      why: 'Zoom scales the image proportionally.',
    },
  },
  {
    slug: 'radiobutton',
    topic: 'c403-u3-t09',
    control: { name: 'radCash', type: 'RadioButton' },
    preview: 'radiobutton',
    props: [P.text('Cash'), P.bool('Checked', false, 'CheckedChanged')],
    actions: [
      clickAct('Click this option', '{c}.PerformClick();', (v) => ({
        values: { Checked: true },
        events: [...(v.Checked ? [] : [{ event: 'CheckedChanged' }]), { event: 'Click' }],
      })),
      {
        id: 'other',
        label: 'Click the other option (UPI)',
        run: (v) => (v.Checked ? { values: { Checked: false }, events: [{ event: 'CheckedChanged' }] } : {}),
        cs: () => '((RadioButton)Kit.Find("radUpi")).PerformClick();',
      },
    ],
    events: events('CheckedChanged Click TextChanged'),
    ...handlers({ CheckedChanged: { say: (v) => `Checked: ${B(v.Checked)}`, cs: out('"Checked: " + {c}.Checked') } }),
    setup: [
      'Controls.Add(new Button { Text = "OK", Location = new Point(20, 90) });',
      ...create('RadioButton'),
      '{c}.AutoSize = true;',
      'Controls.Add(new RadioButton { Name = "radUpi", Text = "UPI", Location = new Point(20, 50), AutoSize = true });',
    ],
    checks: [
      ['act:click', 'act:click', 'act:other', 'act:other'],
      ['set:Checked=true', 'act:other', 'set:Text=Money'],
    ],
    explanation:
      'Radio buttons in the same container exclude each other. Choosing the other option clears this one and raises CheckedChanged here.',
    explore: ['Click this option twice.', 'Choose the other option and watch this one.'],
    mistakes: [
      {
        title: 'Forgetting that the handler runs twice',
        text: 'CheckedChanged is raised both when a button is checked and when it is cleared.',
      },
    ],
    predict: {
      question: 'This option is checked and you choose UPI. Does this button raise CheckedChanged?',
      options: ['Yes', 'No'],
      answer: 0,
      why: 'Its Checked value changes from true to false.',
    },
  },
  {
    slug: 'linklabel',
    topic: 'c403-u3-t10',
    control: { name: 'lnkHelp', type: 'LinkLabel' },
    preview: 'linklabel',
    props: [P.text('Open help'), P.bool('LinkVisited', false), P.enabled()],
    actions: [
      clickAct('Click the link', 'Kit.Mouse({c}, {c}.Width / 2, {c}.Height / 2);', (v) =>
        usable(v) ? { values: { LinkVisited: true }, events: [{ event: 'LinkClicked' }] } : {},
      ),
    ],
    events: events('LinkClicked TextChanged EnabledChanged', { LinkClicked: 'LinkLabelLinkClickedEventArgs' }),
    ...handlers({ LinkClicked: { say: () => 'Help opened', cs: `{c}.LinkVisited = true;\n${out('"Help opened"')}` } }),
    setup: [...create('LinkLabel'), '{c}.AutoSize = true;'],
    checks: [
      ['act:click', 'set:LinkVisited=false', 'act:click'],
      ['set:Enabled=false', 'act:click', 'set:Text=More help'],
    ],
    explanation: 'LinkClicked, not Click, is the event for the link. The handler marks the link visited so that its colour changes.',
    explore: ['Click, then set LinkVisited back to false.'],
    mistakes: [{ title: 'Handling Click', text: 'Click is raised anywhere on the control; LinkClicked only on the link.' }],
    predict: {
      question: 'Which event handles a click on the link text?',
      options: ['LinkClicked', 'CheckedChanged', 'ValueChanged'],
      answer: 0,
      why: 'LinkLabel raises LinkClicked for its link area.',
    },
  },
  {
    slug: 'scrollbar',
    topic: 'c403-u3-t11',
    control: { name: 'hsbMarks', type: 'HScrollBar' },
    preview: 'scrollbar',
    props: [P.int('Maximum', 109, 20, 200), P.int('LargeChange', 10, 1, 20), P.int('Value', 40, 0, 200, 'ValueChanged'), P.enabled()],
    limit: (name, value, v) => (name === 'Value' ? Math.min(Number(value), Number(v.Maximum)) : value),
    cascade: (name, v) =>
      name === 'Maximum' && Number(v.Value) > Number(v.Maximum)
        ? { values: { Value: v.Maximum }, events: [{ event: 'ValueChanged' }] }
        : {},
    actions: [
      {
        id: 'left',
        label: 'Press the left arrow key',
        run: (v) => {
          if (!usable(v)) return {};
          const next = Math.max(Number(v.Value) - 1, 0);
          const scroll = { event: 'Scroll' };
          return next === v.Value
            ? { events: [scroll, scroll] }
            : { values: { Value: next }, events: [scroll, { event: 'ValueChanged' }, scroll] };
        },
        cs: (v) => (usable(v) ? 'Kit.Key({c}, Keys.Left);' : '// not usable'),
      },
      {
        id: 'arrow',
        label: 'Press the right arrow key',
        run: (v) => {
          if (!usable(v)) return {};
          const top = Math.max(0, Number(v.Maximum) - Number(v.LargeChange) + 1);
          const next = Math.min(Number(v.Value) + 1, top);
          const scroll = { event: 'Scroll' };
          return next === v.Value
            ? { events: [scroll, scroll] }
            : { values: { Value: next }, events: [scroll, { event: 'ValueChanged' }, scroll] };
        },
        cs: (v) => (usable(v) ? 'Kit.Key({c}, Keys.Right);' : '// not usable'),
      },
    ],
    events: events('ValueChanged Scroll EnabledChanged', { Scroll: 'ScrollEventArgs' }),
    ...handlers({ ValueChanged: { say: (v) => `Value: ${v.Value}`, cs: out('"Value: " + {c}.Value') } }),
    setup: [...create('HScrollBar'), '{c}.Width = 220;', '{c}.TabStop = true;'],
    checks: [
      ['act:arrow', 'act:left', 'set:Value=99', 'act:arrow', 'act:arrow'],
      ['set:Value=100', 'act:arrow', 'set:Enabled=false', 'act:arrow'],
      ['set:Value=0', 'act:left', 'set:Value=80', 'set:Maximum=50'],
    ],
    explanation:
      'Value lies between Minimum and Maximum. A user cannot go beyond Maximum - LargeChange + 1, although code can. Scroll is raised for user actions, twice per key press: the movement and then the end of scrolling.',
    explore: ['Set Value to 100 and press the right arrow.', 'Change LargeChange and find the new user maximum.'],
    mistakes: [{ title: 'Maximum is not reachable', text: 'With LargeChange 10, set Maximum to 109 to let the user reach 100.' }],
    predict: {
      question: 'Maximum is 109 and LargeChange is 10. What is the largest value the user can reach?',
      options: ['109', '100', '99'],
      answer: 1,
      why: '109 - 10 + 1 = 100.',
    },
  },
  {
    slug: 'timer',
    topic: 'c403-u3-t12',
    control: { name: 'tmrClock', type: 'System.Windows.Forms.Timer' },
    preview: 'timer',
    props: [P.int('Interval', 1000, 1000, 10000), P.bool('Enabled', false)],
    runtime: { Ticks: 0 },
    actions: [
      {
        id: 'tick',
        label: 'Let one interval pass',
        run: (v) => (v.Enabled ? { values: { Ticks: Number(v.Ticks) + 1 }, events: [{ event: 'Tick' }] } : {}),
        cs: (v) => (v.Enabled ? 'RaiseTick({c});' : '// a stopped timer does not tick'),
      },
    ],
    events: events('Tick'),
    handler: (_e, v) => `Ticks: ${v.Ticks}`,
    handlerCs: () => `tickCount++;\n((ProgressBar)Controls["prgTicks"]!).Value = Math.Min(10, tickCount);\n${out('"Ticks: " + tickCount')}`,
    fields: ['private int tickCount;'],
    setup: [
      '{c} = new System.Windows.Forms.Timer();',
      'Controls.Add(new ProgressBar { Name = "prgTicks", Maximum = 10, Location = new Point(20, 20), Width = 200 });',
    ],
    checks: [['act:tick', 'set:Enabled=true', 'act:tick', 'act:tick', 'set:Enabled=false', 'act:tick']],
    explanation:
      'A timer has no picture. While Enabled is true it raises Tick after every Interval milliseconds. Here you decide when an interval passes.',
    explore: ['Try to tick before enabling the timer.', 'Enable it, tick three times and stop it.'],
    mistakes: [{ title: 'Never starting', text: 'Without Start() or Enabled = true the Tick handler never runs.' }],
    predict: {
      question: 'Interval is 2000. How often is Tick raised while the timer runs?',
      options: ['Twice a second', 'Every 2 seconds', 'Every 2000 seconds'],
      answer: 1,
      why: 'Interval is in milliseconds.',
    },
  },
  {
    slug: 'panel',
    topic: 'c403-u3-t13',
    control: { name: 'pnlDetails', type: 'Panel' },
    preview: 'panel',
    props: [P.enabled(), P.visible(), P.choice('BorderStyle', 'FixedSingle', ['None', 'FixedSingle', 'Fixed3D']), P.width(200)],
    actions: [clickAct('Click the panel', mouse(150, 60))],
    events: events('Click EnabledChanged VisibleChanged SizeChanged'),
    // A different border changes the client area, and the panel raises SizeChanged.
    cascade: (name) => (name === 'BorderStyle' ? { events: [{ event: 'SizeChanged' }] } : {}),
    ...handlers({ Click: { say: () => 'Panel clicked', cs: out('"Panel clicked"') } }),
    setup: [
      ...create('Panel'),
      '{c}.Size = new Size(200, 80);',
      '{c}.Controls.Add(new Button { Text = "Inside", Location = new Point(10, 10) });',
    ],
    checks: [
      ['act:click', 'set:Enabled=false', 'act:click', 'set:Visible=false'],
      ['set:BorderStyle=Fixed3D', 'set:BorderStyle=None', 'set:BorderStyle=FixedSingle', 'set:Width=260', 'act:click'],
    ],
    explanation: 'A panel holds other controls. Hiding or disabling the panel hides or disables everything inside it.',
    explore: ['Disable the panel and look at the button inside.', 'Hide the panel.'],
    mistakes: [{ title: 'Controls placed on top, not inside', text: 'Only controls in pnlDetails.Controls follow the panel.' }],
    predict: {
      question: 'The panel is hidden. Is the button inside still visible?',
      options: ['Yes', 'No'],
      answer: 1,
      why: 'Children are shown inside their container.',
    },
  },
  {
    slug: 'listview',
    topic: 'c403-u3-t14',
    control: { name: 'lvwStudents', type: 'ListView' },
    preview: 'listview',
    props: [
      P.choice('View', 'Details', ['Details', 'List', 'SmallIcon'], undefined, '{c}.View = View.{v};'),
      P.bool('GridLines', false),
      P.bool('FullRowSelect', true),
      P.enabled(),
    ],
    runtime: { Selected: -1 },
    restore: (v) => (Number(v.Selected) >= 0 ? [`{c}.Items[${v.Selected}].Selected = true;`] : []),
    reads: { Selected: '{c}.SelectedIndices.Count > 0 ? {c}.SelectedIndices[0] : -1' },
    actions: [
      {
        id: 'select',
        label: 'Select a row',
        choices: () => ['Asha', 'Ravi', 'Meera'],
        run: (v, a) => {
          const i = ['Asha', 'Ravi', 'Meera'].indexOf(a);
          if (i < 0 || i === v.Selected || !usable(v)) return {};
          const e = { event: 'SelectedIndexChanged' };
          return { values: { Selected: i }, events: Number(v.Selected) >= 0 ? [e, e] : [e] };
        },
        cs: (v, a) => {
          const i = ['Asha', 'Ravi', 'Meera'].indexOf(a);
          return i < 0 || !usable(v) ? '' : `{c}.Items[${i}].Selected = true;`;
        },
      },
    ],
    events: events('SelectedIndexChanged EnabledChanged'),
    handler: (e, v) => (e === 'SelectedIndexChanged' ? `Row: ${['Asha', 'Ravi', 'Meera'][Number(v.Selected)] ?? '(none)'}` : null),
    handlerCs: (e) =>
      e === 'SelectedIndexChanged' ? `if ({c}.SelectedItems.Count > 0)\n{\n    ${out('"Row: " + {c}.SelectedItems[0].Text')}\n}` : null,
    setup: [
      ...create('ListView'),
      '{c}.Size = new Size(260, 100);',
      '{c}.MultiSelect = false;',
      '{c}.HideSelection = false;',
      '{c}.Columns.Add("Name", 120);',
      '{c}.Columns.Add("Marks", 80);',
      '{c}.Items.Add(new ListViewItem(new[] { "Asha", "78" }));',
      '{c}.Items.Add(new ListViewItem(new[] { "Ravi", "64" }));',
      '{c}.Items.Add(new ListViewItem(new[] { "Meera", "91" }));',
    ],
    checks: [
      ['act:select=Ravi', 'act:select=Ravi', 'act:select=Meera'],
      ['set:View=List', 'set:GridLines=true', 'act:select=Asha', 'set:Enabled=false', 'act:select=Ravi'],
    ],
    explanation:
      'Changing the selected row raises SelectedIndexChanged twice: once when the old row is deselected and once when the new row is selected. Always check SelectedItems.Count.',
    explore: ['Select one row and then another, and count the events.', 'Switch the View.'],
    mistakes: [{ title: 'Reading SelectedItems[0] directly', text: 'During the first of the two events the selection is empty.' }],
    predict: {
      question: 'Row 1 is selected and you select row 2. How often is SelectedIndexChanged raised?',
      options: ['Once', 'Twice', 'Never'],
      answer: 1,
      why: 'One event for the deselection and one for the new selection.',
    },
  },
  {
    slug: 'treeview',
    topic: 'c403-u3-t15',
    control: { name: 'tvwCollege', type: 'TreeView' },
    preview: 'treeview',
    props: [P.bool('CheckBoxes', false), P.enabled()],
    runtime: { Selected: 'College', Expanded: false, Items: 'B.Sc.|M.Sc.' },
    restore: (v) => [
      ...(v.Expanded ? ['{c}.Nodes[0].Expand();'] : []),
      ...(v.Selected !== 'College' ? [`{c}.SelectedNode = {c}.Nodes[0].Nodes[${literal(String(v.Selected))}];`] : []),
    ],
    reads: { Selected: '{c}.SelectedNode!.Text', Expanded: '{c}.Nodes[0].IsExpanded' },
    actions: [
      {
        id: 'select',
        label: 'Select a node',
        choices: (v) => ['College', ...items(v)],
        run: (v, a) =>
          a === v.Selected || !['College', ...items(v)].includes(a) || !usable(v)
            ? {}
            : {
                values: { Selected: a, Expanded: v.Expanded || a !== 'College' },
                events: [...(!v.Expanded && a !== 'College' ? [{ event: 'AfterExpand' }] : []), { event: 'AfterSelect' }],
              },
        cs: (v, a) =>
          usable(v)
            ? a === 'College'
              ? '{c}.SelectedNode = {c}.Nodes[0];'
              : `{c}.SelectedNode = {c}.Nodes[0].Nodes[${literal(a)}];`
            : '// not usable',
      },
      {
        id: 'toggle',
        label: 'Expand or collapse the root',
        run: (v): Change =>
          !usable(v)
            ? {}
            : v.Expanded
              ? { values: { Expanded: false, Selected: 'College' }, events: [{ event: 'AfterCollapse' }] }
              : { values: { Expanded: true }, events: [{ event: 'AfterExpand' }] },
        cs: (v) => (!usable(v) ? '' : v.Expanded ? '{c}.Nodes[0].Collapse();' : '{c}.Nodes[0].Expand();'),
      },
    ],
    initialResult: 'Selected: College',
    events: events('AfterSelect AfterExpand AfterCollapse EnabledChanged', {
      AfterSelect: 'TreeViewEventArgs',
      AfterExpand: 'TreeViewEventArgs',
      AfterCollapse: 'TreeViewEventArgs',
    }),
    ...handlers({ AfterSelect: { say: (v) => `Selected: ${v.Selected}`, cs: out('"Selected: " + e.Node!.Text') } }),
    setup: [
      ...create('TreeView'),
      '{c}.HideSelection = false;',
      'TreeNode root = {c}.Nodes.Add("College", "College");',
      'root.Nodes.Add("B.Sc.", "B.Sc.");',
      'root.Nodes.Add("M.Sc.", "M.Sc.");',
      '{c}.SelectedNode = root;',
    ],
    checks: [
      ['act:toggle', 'act:select=M.Sc.', 'act:select=M.Sc.', 'act:toggle'],
      ['act:select=B.Sc.', 'act:select=College', 'act:toggle', 'set:CheckBoxes=true'],
    ],
    explanation:
      'Nodes form a hierarchy. Selecting a hidden child expands its parent first. AfterSelect reports the new node in e.Node; it also runs once when the form appears. Collapsing the root from code moves the selection to the root without raising AfterSelect.',
    explore: ['Select a child while the root is collapsed.', 'Collapse the root while a child is selected.'],
    mistakes: [{ title: 'Ignoring null', text: 'SelectedNode can be null before anything is selected.' }],
    predict: {
      question: 'Which event argument gives the selected node?',
      options: ['sender.Text', 'e.Node', 'e.Item'],
      answer: 1,
      why: 'AfterSelect passes a TreeViewEventArgs whose Node is the selected node.',
    },
  },
  {
    slug: 'toolbar',
    topic: 'c403-u3-t16',
    control: { name: 'tsbBold', type: 'ToolStripButton' },
    preview: 'toolbar',
    props: [P.text('Bold'), P.bool('CheckOnClick', true), P.bool('Checked', false, 'CheckedChanged'), P.enabled()],
    actions: [
      clickAct('Click the toolbar button', '{c}.PerformClick();', (v) =>
        !usable(v)
          ? {}
          : v.CheckOnClick
            ? { values: { Checked: !v.Checked }, events: [{ event: 'CheckedChanged' }, { event: 'Click' }] }
            : { events: [{ event: 'Click' }] },
      ),
    ],
    events: events('Click CheckedChanged TextChanged EnabledChanged'),
    ...handlers({ Click: { say: (v) => `Bold on: ${B(v.Checked)}`, cs: out('"Bold on: " + {c}.Checked') } }),
    setup: ['ToolStrip strip = new ToolStrip();', '{c} = new ToolStripButton();', 'strip.Items.Add({c});', 'Controls.Add(strip);'],
    checks: [
      ['act:click', 'act:click', 'set:CheckOnClick=false', 'act:click'],
      ['set:Checked=true', 'set:Enabled=false', 'act:click', 'set:Text=Strong'],
    ],
    explanation:
      'The legacy ToolBar does not exist in modern .NET; a ToolStrip button does its job. With CheckOnClick the button stays pressed.',
    explore: ['Turn CheckOnClick off and click again.'],
    mistakes: [{ title: 'Writing ToolBar code', text: 'ToolBar is not available in modern Windows Forms. Use ToolStrip.' }],
    predict: {
      question: 'CheckOnClick is true and Checked is false. What is Checked after one click?',
      options: ['false', 'true'],
      answer: 1,
      why: 'The click toggles the button before Click is raised.',
    },
  },
  {
    slug: 'statusbar',
    topic: 'c403-u3-t17',
    control: { name: 'tslStatus', type: 'ToolStripStatusLabel' },
    preview: 'statusbar',
    props: [P.text('Ready'), P.bool('Spring', false), P.visible()],
    actions: [clickAct('Click the status label')],
    events: events('Click TextChanged VisibleChanged'),
    ...handlers({ TextChanged: { say: (v) => `Status: ${v.Text}`, cs: out('"Status: " + {c}.Text') } }),
    setup: [
      'StatusStrip status = new StatusStrip();',
      '{c} = new ToolStripStatusLabel();',
      'status.Items.Add({c});',
      'Controls.Add(status);',
    ],
    checks: [
      ['set:Text=Saving', 'set:Text=Saved', 'act:click'],
      ['set:Spring=true', 'set:Visible=false', 'act:click'],
    ],
    explanation: 'The legacy StatusBar does not exist in modern .NET; a StatusStrip with a status label replaces it.',
    explore: ['Change the status text and watch TextChanged.'],
    mistakes: [{ title: 'Interrupting instead of informing', text: 'Routine messages belong in the status strip, not in message boxes.' }],
    predict: {
      question: 'Which control replaces StatusBar?',
      options: ['StatusStrip', 'ToolStrip', 'Panel'],
      answer: 0,
      why: 'StatusStrip is the modern status bar.',
    },
  },
  {
    slug: 'user-control',
    topic: 'c403-u3-t18',
    control: { name: 'markEntry', type: 'MarkEntry' },
    preview: 'usercontrol',
    props: [
      { name: 'Subject', kind: 'text', def: 'C#.NET', maxLength: 20, read: '{c}.Subject' },
      { name: 'Mark', kind: 'text', def: '', maxLength: 3, raises: 'MarkChanged', read: '{c}.Mark' },
    ],
    actions: [],
    events: events('MarkChanged'),
    ...handlers({ MarkChanged: { say: (v) => `${v.Subject}: ${v.Mark}`, cs: out('{c}.Subject + ": " + {c}.Mark') } }),
    setup: create('MarkEntry'),
    checks: [
      ['set:Mark=7', 'set:Mark=78', 'set:Mark=78'],
      ['set:Subject=DBMS', 'set:Mark=91', 'set:Mark='],
    ],
    explanation:
      'MarkEntry is a user control built from a label and a text box. The form uses its properties and its own MarkChanged event and never touches the inner controls.',
    explore: ['Change Subject, then type a mark.'],
    mistakes: [{ title: 'Exposing inner controls', text: 'Give the control properties and events instead.' }],
    predict: {
      question: 'From which class does a user control derive?',
      options: ['Form', 'UserControl', 'Component'],
      answer: 1,
      why: 'UserControl provides the design surface and container behaviour.',
    },
  },
  {
    slug: 'messagebox-inputbox',
    topic: 'c403-u3-t19',
    control: { name: 'btnShow', type: 'Button' },
    preview: 'messagebox',
    props: [
      { name: 'Caption', kind: 'text', def: 'Confirm', maxLength: 30, cs: 'caption = {v};' },
      { name: 'Message', kind: 'text', def: 'Delete this record?', maxLength: 60, cs: 'message = {v};' },
      {
        name: 'Buttons',
        kind: 'enum',
        def: 'YesNo',
        options: ['OK', 'OKCancel', 'YesNo', 'YesNoCancel'],
        cs: 'buttons = MessageBoxButtons.{v};',
      },
      {
        name: 'Icon',
        kind: 'enum',
        def: 'Question',
        options: ['Information', 'Question', 'Warning', 'Error'],
        cs: 'icon = MessageBoxIcon.{v};',
      },
    ],
    runtime: { Answer: '' },
    fields: [
      'private string caption = "";',
      'private string message = "";',
      'private MessageBoxButtons buttons;',
      'private MessageBoxIcon icon;',
    ],
    actions: [
      {
        id: 'click',
        label: 'Click Show',
        run: (v) => ({
          dialog: {
            title: String(v.Caption),
            message: String(v.Message),
            kind: String(v.Icon),
            buttons: String(v.Buttons)
              .split(/(?=[A-Z][a-z])|(?<=OK)/)
              .filter(Boolean),
          },
        }),
        cs: () => '',
      },
      {
        id: 'answer',
        label: 'Answer the box',
        inDialog: true,
        choices: (v) =>
          String(v.Buttons)
            .split(/(?=[A-Z][a-z])|(?<=OK)/)
            .filter(Boolean),
        run: (v, a) =>
          String(v.Buttons)
            .split(/(?=[A-Z][a-z])|(?<=OK)/)
            .includes(a)
            ? { values: { Answer: a }, events: [{ event: 'Click' }], dialog: null }
            : {},
        cs: (_v, a) => `Kit.Dialog(() => {c}.PerformClick(), DialogResult.${a});`,
      },
    ],
    events: events('Click'),
    handler: (_e, v) => `DialogResult: ${v.Answer}`,
    handlerCs: () => `DialogResult answer = MessageBox.Show(message, caption, buttons, icon);\n${out('"DialogResult: " + answer')}`,
    setup: [...create('Button'), '{c}.Text = "Show";'],
    checks: [
      ['act:click', 'act:answer=Yes', 'act:click', 'act:answer=No'],
      ['set:Buttons=OKCancel', 'set:Caption=Save', 'set:Message=Save the file?', 'act:click', 'act:answer=Cancel'],
      ['set:Buttons=OK', 'set:Icon=Information', 'act:click', 'act:answer=OK'],
    ],
    explanation:
      'MessageBox.Show waits for the user and returns the chosen DialogResult. C# has no InputBox class; a custom dialog or the Visual Basic InputBox is used (see the lesson).',
    explore: ['Change the buttons and icon, then show the box.'],
    mistakes: [{ title: 'Ignoring the result', text: 'Act only on the answer the user actually gave.' }],
    predict: {
      question: 'What does MessageBox.Show return?',
      options: ['A string', 'A DialogResult', 'A bool'],
      answer: 1,
      why: 'The result names the button that closed the box.',
    },
  },
];
