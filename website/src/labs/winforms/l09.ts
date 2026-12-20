/**
 * Lab L09 Interface Design Gallery: dialogs, menus, strips and containers of Unit 4. Files are a dictionary in
 * memory and every dialog is a labelled teaching drawing; nothing on the student's computer is opened or saved.
 */
import { literal, P, type Act, type Change, type Prop, type Scenario, type Values } from './model.ts';

const out = (expr: string) => `lblResult.Text = ${expr};`;
const events = (names: string, args: Record<string, string> = {}) =>
  Object.fromEntries(names.split(' ').map((n) => [n, args[n] ?? 'EventArgs']));
function handlers(map: Record<string, { say: (v: Values) => string; cs: string }>) {
  return {
    handler: (e: string, v: Values) => map[e]?.say(v) ?? null,
    handlerCs: (e: string) => map[e]?.cs ?? null,
  };
}
const list = (v: unknown) => String(v).split('|').filter(Boolean);
/** A property that is a private field of the generated form, not a control property. */
const field = (name: string, label: string, def: string, maxLength = 60): Prop => ({
  name: label,
  kind: 'text',
  def,
  maxLength,
  cs: `${name} = {v};`,
});

/** A button that opens a simulated dialog; `runtime.Dialog` holds the buttons of the open dialog. */
const openAct = (id: string, label: string, dialog: (v: Values) => NonNullable<Change['dialog']>): Act => ({
  id,
  label,
  run: (v) => {
    const d = dialog(v);
    return { values: { Dialog: d.buttons.join('|'), Pending: id }, dialog: d };
  },
  cs: () => '',
});
const answerAct = (apply: (v: Values, a: string) => Change, cs: (v: Values, a: string) => string): Act => ({
  id: 'answer',
  label: 'Answer the dialog',
  inDialog: true,
  choices: (v) => list(v.Dialog),
  run: (v, a) => {
    if (!list(v.Dialog).includes(a)) return {};
    const c = apply(v, a);
    return { ...c, values: { ...c.values, Dialog: '', Pending: '' }, dialog: null };
  },
  cs,
});
const cancel = (button: string) => `Kit.Dialog(() => ((Button)Kit.Find("${button}")).PerformClick(), DialogResult.Cancel);`;
const addButton = (name: string, text: string, top: number, click: string) => [
  `Button ${name} = new Button { Name = "${name}", Text = "${text}", Location = new Point(12, ${top}) };`,
  `${name}.Click += (sender, e) => ${click};`,
  `Controls.Add(${name});`,
];

const SAMPLES: Record<string, string> = { 'marks.txt': 'Asha 78, Ravi 64', 'notes.txt': 'Revise Unit 4' };
const FILES_FIELD = [
  'private readonly Dictionary<string, string> files = new Dictionary<string, string>',
  '{',
  '    ["marks.txt"] = "Asha 78, Ravi 64",',
  '    ["notes.txt"] = "Revise Unit 4",',
  '};',
];

const FONTS: Record<string, [string, number]> = {
  'Arial 14': ['Arial', 14],
  'Consolas 12': ['Consolas', 12],
  'Segoe UI 9': ['Segoe UI', 9],
};

// ---- Dock and Anchor geometry inside a panel 100 pixels high ----
const DOCKS = ['DockStyle.None', 'DockStyle.Top', 'DockStyle.Bottom', 'DockStyle.Left', 'DockStyle.Right', 'DockStyle.Fill'];
const ANCHORS = [
  'AnchorStyles.Top | AnchorStyles.Left',
  'AnchorStyles.Top | AnchorStyles.Right',
  'AnchorStyles.Bottom | AnchorStyles.Right',
  'AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right',
];
type Bounds = { Left: number; Top: number; Width: number; Height: number };
/** Events of a control whose bounds change: LocationChanged first, then SizeChanged. */
const moved = (a: Values, b: Bounds) => [
  ...(a.Left !== b.Left || a.Top !== b.Top ? [{ event: 'LocationChanged' }] : []),
  ...(a.Width !== b.Width || a.Height !== b.Height ? [{ event: 'SizeChanged' }] : []),
];
function docked(dock: string, panel: number): Bounds {
  if (dock === 'DockStyle.Top') return { Left: 0, Top: 0, Width: panel, Height: 30 };
  if (dock === 'DockStyle.Bottom') return { Left: 0, Top: 70, Width: panel, Height: 30 };
  if (dock === 'DockStyle.Left') return { Left: 0, Top: 0, Width: 80, Height: 100 };
  if (dock === 'DockStyle.Right') return { Left: panel - 80, Top: 0, Width: 80, Height: 100 };
  if (dock === 'DockStyle.Fill') return { Left: 0, Top: 0, Width: panel, Height: 100 };
  return { Left: 10, Top: 10, Width: 80, Height: 30 };
}
const boundsReads = { Left: '{c}.Left', Top: '{c}.Top', Width: '{c}.Width', Height: '{c}.Height' };

/** Where the fourth of four 60 x 23 buttons (margin 3) lands in a flow panel 100 pixels high. */
function fourth(width: number, direction: string, wrap: boolean) {
  const down = direction === 'FlowDirection.TopDown';
  const per = !wrap ? 4 : down ? 3 : Math.max(1, Math.floor(width / 66));
  const [line, pos] = [Math.floor(3 / per), 3 % per];
  return { X: 3 + (down ? line : pos) * 66, Y: 3 + (down ? pos : line) * 29 };
}

export const L09: Scenario[] = [
  {
    slug: 'messagebox',
    topic: 'c403-u4-t06',
    control: { name: 'btnClose', type: 'Button' },
    preview: 'messagebox',
    props: [
      field('caption', 'Caption', 'Unsaved changes', 30),
      field('message', 'Message', 'Save the changes?'),
      {
        name: 'Buttons',
        kind: 'enum',
        def: 'YesNoCancel',
        options: ['YesNo', 'YesNoCancel'],
        cs: 'buttons = MessageBoxButtons.{v};',
      },
    ],
    runtime: { Dialog: '', Pending: '', Answer: '' },
    fields: ['private string caption = "";', 'private string message = "";', 'private MessageBoxButtons buttons;'],
    actions: [
      openAct('click', 'Click Close', (v) => ({
        title: String(v.Caption),
        message: String(v.Message),
        kind: 'Warning',
        buttons: v.Buttons === 'YesNo' ? ['Yes', 'No'] : ['Yes', 'No', 'Cancel'],
      })),
      answerAct(
        (_v, a) => ({ values: { Answer: a }, events: [{ event: 'Click' }] }),
        (_v, a) => `Kit.Dialog(() => {c}.PerformClick(), DialogResult.${a});`,
      ),
    ],
    events: events('Click'),
    handler: (_e, v) => ({ Yes: 'Saved, then closed', No: 'Closed without saving', Cancel: 'Still editing' })[String(v.Answer)] ?? null,
    handlerCs: () =>
      'DialogResult answer = MessageBox.Show(message, caption, buttons, MessageBoxIcon.Warning);\nlblResult.Text = answer == DialogResult.Yes ? "Saved, then closed"\n    : answer == DialogResult.No ? "Closed without saving"\n    : "Still editing";',
    setup: ['{c} = new Button { Text = "Close", Location = new Point(12, 12) };', 'Controls.Add({c});'],
    checks: [
      ['act:click', 'act:answer=Yes', 'act:click', 'act:answer=No', 'act:click', 'act:answer=Cancel'],
      ['set:Buttons=YesNo', 'set:Message=Discard the draft?', 'act:click', 'act:answer=No'],
    ],
    explanation:
      'MessageBox.Show is modal: the next line runs only after the user answers. A question about unsaved work needs three answers so that the user can also go back.',
    explore: ['Try each answer and read what the handler decided.', 'Change the buttons to YesNo and see which choice disappears.'],
    mistakes: [{ title: 'Treating every non-Yes answer as No', text: 'Cancel means the user wants to stay.' }],
    predict: {
      question: 'The box has Yes, No and Cancel. Which answer should keep the form open unchanged?',
      options: ['Yes', 'No', 'Cancel'],
      answer: 2,
      why: 'Cancel means do nothing.',
    },
  },
  {
    slug: 'file-dialogs',
    topic: 'c403-u4-t01',
    control: { name: 'txtContent', type: 'TextBox' },
    preview: 'files',
    props: [P.text('', 40)],
    runtime: { Dialog: '', Pending: '' },
    fields: FILES_FIELD,
    methods: [
      'private void LoadSample(string name)\n{\n    txtContent.Text = files[name];\n    lblResult.Text = "Opened " + name;\n}',
      'private void Open()\n{\n    using OpenFileDialog dialog = new OpenFileDialog { Title = "Open a sample file" };\n    if (dialog.ShowDialog(this) == DialogResult.OK) LoadSample(Path.GetFileName(dialog.FileName));\n    else lblResult.Text = "Open cancelled";\n}',
      'private void SaveSample(string name)\n{\n    files[name] = txtContent.Text;\n    lblResult.Text = "Saved " + name;\n}',
      'private void Save()\n{\n    using SaveFileDialog dialog = new SaveFileDialog { Title = "Save the sample file" };\n    if (dialog.ShowDialog(this) == DialogResult.OK) SaveSample(Path.GetFileName(dialog.FileName));\n    else lblResult.Text = "Save cancelled";\n}',
    ],
    actions: [
      openAct('open', 'Open...', () => ({
        title: 'Open a sample file',
        message: 'Sample files held in memory',
        kind: 'File',
        buttons: ['marks.txt', 'notes.txt', 'Cancel'],
      })),
      openAct('save', 'Save As...', () => ({
        title: 'Save the sample file',
        message: 'Choose a name',
        kind: 'File',
        buttons: ['notes.txt', 'copy.txt', 'Cancel'],
      })),
      answerAct(
        (v, a) => {
          const saving = v.Pending === 'save';
          if (a === 'Cancel') return { result: saving ? 'Save cancelled' : 'Open cancelled' };
          if (saving) return { result: `Saved ${a}` };
          const text = SAMPLES[a];
          return { values: { Text: text }, events: text === v.Text ? [] : [{ event: 'TextChanged' }], result: `Opened ${a}` };
        },
        (v, a) => {
          const saving = v.Pending === 'save';
          if (a === 'Cancel') return cancel(saving ? 'btnSave' : 'btnOpen');
          return `Check.Invoke(form, "${saving ? 'SaveSample' : 'LoadSample'}", ${literal(a)});`;
        },
      ),
    ],
    events: events('TextChanged'),
    handler: () => null,
    handlerCs: () => '// the content changed: a real editor would mark the file as modified here',
    setup: [
      '{c} = new TextBox { Location = new Point(12, 12), Width = 260 };',
      'Controls.Add({c});',
      ...addButton('btnOpen', 'Open...', 44, 'Open()'),
      ...addButton('btnSave', 'Save As...', 76, 'Save()'),
    ],
    checks: [
      ['act:open', 'act:answer=marks.txt', 'act:open', 'act:answer=Cancel', 'act:open', 'act:answer=notes.txt'],
      ['set:Text=Draft', 'act:save', 'act:answer=copy.txt', 'act:save', 'act:answer=Cancel'],
    ],
    explanation:
      'A file dialog only returns a name. The program reads or writes after the user confirms, and leaves everything unchanged on Cancel. Here a dictionary stands for the disk, so no real file is touched.',
    explore: ['Open a sample, then cancel a second Open and check the text.', 'Change the text and save it under another name.'],
    mistakes: [{ title: 'Using the name after Cancel', text: 'Read FileName only when ShowDialog returns DialogResult.OK.' }],
    predict: {
      question: 'A file is shown and the user presses Cancel in the Open dialog. What happens to the text?',
      options: ['It is cleared', 'It stays as it was', 'An exception is thrown'],
      answer: 1,
      why: 'Cancel means no change.',
    },
  },
  {
    slug: 'font-dialog',
    topic: 'c403-u4-t03',
    control: { name: 'txtSample', type: 'TextBox' },
    preview: 'font',
    props: [P.text('Sample text', 30)],
    runtime: { Dialog: '', Pending: '', Font: 'Segoe UI 9' },
    fields: [],
    methods: [
      'private void ApplyFont(string family, float size)\n{\n    txtSample.Font = new Font(family, size);\n}',
      'private void ChooseFont()\n{\n    using FontDialog dialog = new FontDialog { Font = txtSample.Font };\n    if (dialog.ShowDialog(this) == DialogResult.OK) txtSample.Font = dialog.Font;\n    else lblResult.Text = "Font unchanged";\n}',
    ],
    restore: (v) => (v.Font === 'Segoe UI 9' ? [] : [`ApplyFont("${FONTS[String(v.Font)][0]}", ${FONTS[String(v.Font)][1]}f);`]),
    reads: { Font: '{c}.Font.Name + " " + {c}.Font.Size' },
    actions: [
      openAct('font', 'Font...', () => ({
        title: 'Font',
        message: 'Choose a font',
        kind: 'System',
        buttons: ['Arial 14', 'Consolas 12', 'Segoe UI 9', 'Cancel'],
      })),
      answerAct(
        (v, a) =>
          a === 'Cancel' ? { result: 'Font unchanged' } : { values: { Font: a }, events: a === v.Font ? [] : [{ event: 'FontChanged' }] },
        (_v, a) => (a === 'Cancel' ? cancel('btnFont') : `Check.Invoke(form, "ApplyFont", "${FONTS[a][0]}", ${FONTS[a][1]}f);`),
      ),
    ],
    events: events('FontChanged TextChanged'),
    ...handlers({ FontChanged: { say: (v) => `Font: ${v.Font}`, cs: out('"Font: " + txtSample.Font.Name + " " + txtSample.Font.Size') } }),
    setup: [
      '{c} = new TextBox { Location = new Point(12, 12), Width = 260, Font = new Font("Segoe UI", 9) };',
      'Controls.Add({c});',
      ...addButton('btnFont', 'Font...', 60, 'ChooseFont()'),
    ],
    checks: [
      ['act:font', 'act:answer=Arial 14', 'act:font', 'act:answer=Cancel', 'act:font', 'act:answer=Arial 14'],
      ['act:font', 'act:answer=Consolas 12', 'set:Text=Practical', 'act:font', 'act:answer=Segoe UI 9'],
    ],
    explanation:
      'The dialog receives the present font and returns a new Font object. Assigning it raises FontChanged; choosing the same font again does not.',
    explore: ['Choose the same font twice.', 'Cancel the dialog and compare the text.'],
    mistakes: [{ title: 'Forgetting to preselect', text: 'Set dialog.Font first so the user sees the present choice.' }],
    predict: {
      question: 'Which object is assigned after OK?',
      options: ['A new Font', 'The old Font with new properties', 'A string'],
      answer: 0,
      why: 'Font objects cannot be changed.',
    },
  },
  {
    slug: 'color-dialog',
    topic: 'c403-u4-t04',
    control: { name: 'pnlPreview', type: 'Panel' },
    preview: 'colour',
    props: [P.visible()],
    runtime: { Dialog: '', Pending: '', BackColor: 'White' },
    methods: [
      'private void ApplyColor(string name)\n{\n    pnlPreview.BackColor = Color.FromName(name);\n}',
      'private void ChooseColor()\n{\n    using ColorDialog dialog = new ColorDialog { Color = pnlPreview.BackColor };\n    if (dialog.ShowDialog(this) == DialogResult.OK) pnlPreview.BackColor = dialog.Color;\n    else lblResult.Text = "Colour unchanged";\n}',
    ],
    restore: (v) => [`ApplyColor("${v.BackColor}");`],
    reads: { BackColor: '{c}.BackColor.Name' },
    actions: [
      openAct('colour', 'Colour...', () => ({
        title: 'Colour',
        message: 'Choose a colour',
        kind: 'System',
        buttons: ['LightYellow', 'LightBlue', 'Gainsboro', 'Cancel'],
      })),
      answerAct(
        (v, a) =>
          a === 'Cancel'
            ? { result: 'Colour unchanged' }
            : { values: { BackColor: a }, events: a === v.BackColor ? [] : [{ event: 'BackColorChanged' }] },
        (_v, a) => (a === 'Cancel' ? cancel('btnColor') : `Check.Invoke(form, "ApplyColor", "${a}");`),
      ),
    ],
    events: events('BackColorChanged VisibleChanged'),
    ...handlers({ BackColorChanged: { say: (v) => `Colour: ${v.BackColor}`, cs: out('"Colour: " + pnlPreview.BackColor.Name') } }),
    setup: [
      '{c} = new Panel { Location = new Point(12, 12), Size = new Size(200, 60), BorderStyle = BorderStyle.FixedSingle, BackColor = Color.White };',
      'Controls.Add({c});',
      ...addButton('btnColor', 'Colour...', 84, 'ChooseColor()'),
    ],
    checks: [
      ['act:colour', 'act:answer=LightBlue', 'act:colour', 'act:answer=Cancel', 'act:colour', 'act:answer=LightYellow'],
      ['set:Visible=false', 'set:Visible=true', 'act:colour', 'act:answer=Gainsboro'],
    ],
    explanation: 'ColorDialog.Color carries the colour in and out. The control changes only after OK.',
    explore: ['Pick a colour, then cancel another choice.'],
    mistakes: [{ title: 'Applying the colour before the result is known', text: 'Test ShowDialog first.' }],
    predict: {
      question: 'Which event follows a new BackColor?',
      options: ['Click', 'BackColorChanged', 'Load'],
      answer: 1,
      why: 'The control reports the change.',
    },
  },
  {
    slug: 'print-dialog',
    topic: 'c403-u4-t05',
    control: { name: 'lblStatus', type: 'Label' },
    preview: 'print',
    props: [P.text('Ready', 40)],
    runtime: { Dialog: '', Pending: '' },
    methods: [
      'private void DrawPages()\n{\n    using PrintDocument document = new PrintDocument();\n    document.PrintPage += (sender, e) => e.Graphics!.DrawString("Marks report", Font, Brushes.Black, e.MarginBounds.Location);\n    PreviewPrintController pages = new PreviewPrintController();\n    document.PrintController = pages; // draws in memory; nothing goes to a printer\n    document.Print();\n    lblStatus.Text = "Pages drawn: " + pages.GetPreviewPageInfo().Length;\n}',
      'private void Print()\n{\n    using PrintDialog dialog = new PrintDialog { UseEXDialog = true };\n    if (dialog.ShowDialog(this) == DialogResult.OK) DrawPages();\n    else lblResult.Text = "Printing cancelled";\n}',
    ],
    actions: [
      openAct('print', 'Print...', () => ({
        title: 'Print',
        message: 'No printer is used in this lab',
        kind: 'System',
        buttons: ['Print', 'Cancel'],
      })),
      answerAct(
        (v, a) => {
          if (a === 'Cancel') return { result: 'Printing cancelled' };
          const text = 'Pages drawn: 1';
          return { values: { Text: text }, events: v.Text === text ? [] : [{ event: 'TextChanged' }] };
        },
        (_v, a) => (a === 'Cancel' ? cancel('btnPrint') : 'Check.Invoke(form, "DrawPages");'),
      ),
    ],
    events: events('TextChanged'),
    ...handlers({ TextChanged: { say: (v) => String(v.Text), cs: out('lblStatus.Text') } }),
    setup: [
      '{c} = new Label { AutoSize = true, Location = new Point(12, 12) };',
      'Controls.Add({c});',
      ...addButton('btnPrint', 'Print...', 44, 'Print()'),
    ],
    checks: [['act:print', 'act:answer=Cancel', 'act:print', 'act:answer=Print', 'act:print', 'act:answer=Print']],
    explanation:
      'PrintDialog only collects the choice. The pages are drawn by PrintDocument in its PrintPage event. This demonstration draws them in memory.',
    explore: ['Cancel first, then choose Print.'],
    mistakes: [{ title: 'Expecting the dialog to print', text: 'Call PrintDocument.Print after OK.' }],
    predict: {
      question: 'Which event draws each page?',
      options: ['PrintPage', 'Paint of the dialog', 'Click'],
      answer: 0,
      why: 'PrintDocument raises PrintPage for every page.',
    },
  },
  {
    slug: 'menustrip',
    topic: 'c403-u4-t06',
    control: { name: 'mnuWrap', type: 'ToolStripMenuItem' },
    preview: 'menu',
    props: [P.text('Word wrap', 30), P.bool('CheckOnClick', true), P.bool('Checked', false, 'CheckedChanged'), P.enabled()],
    actions: [
      {
        id: 'click',
        label: 'Choose View, then this item',
        run: (v) =>
          v.Enabled === false
            ? {}
            : v.CheckOnClick
              ? { values: { Checked: !v.Checked }, events: [{ event: 'CheckedChanged' }, { event: 'Click' }] }
              : { events: [{ event: 'Click' }] },
        cs: () => '{c}.PerformClick();',
      },
    ],
    events: events('Click CheckedChanged TextChanged EnabledChanged'),
    ...handlers({
      Click: { say: (v) => `Word wrap: ${v.Checked ? 'on' : 'off'}`, cs: out('"Word wrap: " + (mnuWrap.Checked ? "on" : "off")') },
    }),
    setup: [
      'MenuStrip menu = new MenuStrip();',
      'ToolStripMenuItem view = new ToolStripMenuItem("&View");',
      '{c} = new ToolStripMenuItem();',
      'view.DropDownItems.Add({c});',
      'menu.Items.Add(view);',
      'Controls.Add(menu);',
      'MainMenuStrip = menu;',
    ],
    checks: [
      ['act:click', 'act:click', 'set:CheckOnClick=false', 'act:click'],
      ['set:Checked=true', 'set:Enabled=false', 'act:click', 'set:Text=Wrap lines'],
    ],
    explanation:
      'A menu is a hierarchy: the MenuStrip holds View, and View holds this item. With CheckOnClick the item shows and keeps a tick.',
    explore: ['Choose the item twice and watch Checked.', 'Disable it and choose it again.'],
    mistakes: [{ title: 'Handling Click when the tick matters', text: 'Code can change Checked without a click; use CheckedChanged.' }],
    predict: {
      question: 'CheckOnClick is false. Does choosing the item tick it?',
      options: ['Yes', 'No'],
      answer: 1,
      why: 'Only CheckOnClick changes Checked automatically.',
    },
  },
  {
    slug: 'context-menu',
    topic: 'c403-u4-t06',
    control: { name: 'ctxUpper', type: 'ToolStripMenuItem' },
    preview: 'context',
    props: [P.text('Make upper case', 30), P.enabled()],
    runtime: { Note: 'sample note' },
    restore: (v) => [`((TextBox)Controls["txtNote"]!).Text = ${literal(String(v.Note))};`],
    reads: { Note: '((TextBox)Kit.Form.Controls["txtNote"]!).Text' },
    actions: [
      {
        id: 'click',
        label: 'Open the context menu and choose the command',
        run: (v) => (v.Enabled === false ? {} : { values: { Note: String(v.Note).toUpperCase() }, events: [{ event: 'Click' }] }),
        cs: () => '{c}.PerformClick();',
      },
    ],
    events: events('Click EnabledChanged TextChanged'),
    ...handlers({
      Click: {
        say: () => 'The note is in capitals',
        cs: 'TextBox note = (TextBox)Controls["txtNote"]!;\nnote.Text = note.Text.ToUpper();\nlblResult.Text = "The note is in capitals";',
      },
    }),
    setup: [
      'TextBox note = new TextBox { Name = "txtNote", Text = "sample note", Location = new Point(12, 12), Width = 220 };',
      'ContextMenuStrip context = new ContextMenuStrip();',
      '{c} = new ToolStripMenuItem();',
      'context.Items.Add({c});',
      'note.ContextMenuStrip = context;',
      'Controls.Add(note);',
    ],
    checks: [
      ['act:click', 'act:click'],
      ['set:Enabled=false', 'act:click', 'set:Text=Capitals', 'set:Enabled=true', 'act:click'],
    ],
    explanation: 'A ContextMenuStrip belongs to one control through its ContextMenuStrip property and offers commands for that control.',
    explore: ['Disable the command and try it.'],
    mistakes: [{ title: 'Forgetting to attach the menu', text: 'Without the ContextMenuStrip property the menu never appears.' }],
    predict: {
      question: 'How is a context menu usually opened?',
      options: ['Right click or the menu key', 'Double click only', 'It is always visible'],
      answer: 0,
      why: 'It appears on request for its control.',
    },
  },
  {
    slug: 'toolstrip-statusstrip',
    topic: 'c403-u4-t07',
    control: { name: 'tsbBold', type: 'ToolStripButton' },
    preview: 'toolstatus',
    props: [P.text('Bold', 20), P.bool('CheckOnClick', true), P.bool('Checked', false, 'CheckedChanged'), P.enabled()],
    runtime: { Status: 'Ready' },
    reads: { Status: 'Kit.Item("lblStatus").Text' },
    restore: (v) => [`((StatusStrip)Controls["status"]!).Items[0].Text = ${literal(String(v.Status))};`],
    actions: [
      {
        id: 'click',
        label: 'Click the tool button',
        run: (v) => {
          if (v.Enabled === false) return {};
          const checked = v.CheckOnClick ? !v.Checked : Boolean(v.Checked);
          return {
            values: { Checked: checked, Status: `Bold is ${checked ? 'on' : 'off'}` },
            events: [...(v.CheckOnClick ? [{ event: 'CheckedChanged' }] : []), { event: 'Click' }],
          };
        },
        cs: () => '{c}.PerformClick();',
      },
    ],
    events: events('Click CheckedChanged EnabledChanged TextChanged'),
    ...handlers({
      Click: {
        say: (v) => String(v.Status),
        cs: '((StatusStrip)Controls["status"]!).Items[0].Text = "Bold is " + (tsbBold.Checked ? "on" : "off");\nlblResult.Text = ((StatusStrip)Controls["status"]!).Items[0].Text;',
      },
    }),
    setup: [
      'ToolStrip strip = new ToolStrip();',
      '{c} = new ToolStripButton();',
      'strip.Items.Add({c});',
      'StatusStrip status = new StatusStrip { Name = "status" };',
      'status.Items.Add(new ToolStripStatusLabel("Ready") { Name = "lblStatus" });',
      'Controls.Add(status);',
      'Controls.Add(strip);',
    ],
    checks: [
      ['act:click', 'act:click', 'set:CheckOnClick=false', 'act:click'],
      ['set:Enabled=false', 'act:click', 'set:Text=B', 'set:Enabled=true', 'act:click'],
    ],
    explanation: 'The ToolStrip gives the command and the StatusStrip reports the result without interrupting the user.',
    explore: ['Click the button and read the status strip.'],
    mistakes: [{ title: 'Showing a message box for every command', text: 'Use the status strip for routine information.' }],
    predict: {
      question: 'Where should a routine confirmation appear?',
      options: ['In a message box', 'In the status strip', 'In the title bar only'],
      answer: 1,
      why: 'The status strip informs without stopping the work.',
    },
  },
  {
    slug: 'flowlayoutpanel',
    topic: 'c403-u4-t09',
    control: { name: 'flow', type: 'FlowLayoutPanel' },
    preview: 'flow',
    props: [
      P.width(280, 300),
      {
        name: 'FlowDirection',
        kind: 'enum',
        def: 'FlowDirection.LeftToRight',
        options: ['FlowDirection.LeftToRight', 'FlowDirection.TopDown'],
        cs: '{c}.FlowDirection = {v};',
        read: '"FlowDirection." + {c}.FlowDirection',
      },
      P.bool('WrapContents', true),
    ],
    runtime: { X: 201, Y: 3 },
    reads: { X: '{c}.Controls[3].Left', Y: '{c}.Controls[3].Top' },
    cascade: (_name, v) => ({ values: fourth(Number(v.Width), String(v.FlowDirection), v.WrapContents === true) }),
    actions: [],
    events: events('SizeChanged'),
    ...handlers({ SizeChanged: { say: (v) => `Width: ${v.Width}`, cs: out('"Width: " + flow.Width') } }),
    setup: [
      '{c} = new FlowLayoutPanel { Location = new Point(12, 12), Size = new Size(280, 100), BorderStyle = BorderStyle.None };',
      'for (int n = 1; n <= 4; n++) {c}.Controls.Add(new Button { Text = "B" + n, Size = new Size(60, 23) });',
      'Controls.Add({c});',
    ],
    checks: [
      ['set:Width=200', 'set:Width=140', 'set:Width=70', 'set:Width=300'],
      [
        'set:FlowDirection=FlowDirection.TopDown',
        'set:WrapContents=false',
        'set:FlowDirection=FlowDirection.LeftToRight',
        'set:Width=100',
        'set:WrapContents=true',
      ],
    ],
    explanation: 'The panel places its buttons in order. Making it narrower moves buttons to a new row; TopDown fills a column first.',
    explore: ['Reduce the width until there is one button in a row.', 'Turn WrapContents off.'],
    mistakes: [{ title: 'Setting Location of a child', text: 'The panel decides the position.' }],
    predict: {
      question: 'Four buttons of 66 pixels each (with margins) in a panel 140 wide, left to right. How many are in the first row?',
      options: ['1', '2', '4'],
      answer: 1,
      why: 'Only two widths of 66 fit into 140.',
    },
  },
  {
    slug: 'groupbox-panel',
    topic: 'c403-u4-t10',
    control: { name: 'grpShift', type: 'GroupBox' },
    preview: 'groupbox',
    props: [P.text('Shift', 20), P.enabled(), P.visible()],
    actions: [],
    events: events('TextChanged EnabledChanged VisibleChanged'),
    ...handlers({
      EnabledChanged: { say: (v) => `Group enabled: ${v.Enabled ? 'True' : 'False'}`, cs: out('"Group enabled: " + grpShift.Enabled') },
    }),
    setup: [
      '{c} = new GroupBox { Location = new Point(12, 12), Size = new Size(180, 80) };',
      '{c}.Controls.Add(new RadioButton { Text = "Morning", Location = new Point(12, 22), AutoSize = true });',
      '{c}.Controls.Add(new RadioButton { Text = "Noon", Location = new Point(12, 48), AutoSize = true });',
      'Controls.Add({c});',
    ],
    checks: [['set:Enabled=false', 'set:Enabled=true', 'set:Text=Batch', 'set:Visible=false', 'set:Visible=true']],
    explanation: 'A container passes Enabled and Visible on to everything inside it, and radio buttons inside it form one group.',
    explore: ['Disable the group and try the radio buttons.'],
    mistakes: [{ title: 'Placing controls over the group', text: 'Controls must be inside its Controls collection.' }],
    predict: {
      question: 'The group is disabled. Can a radio button inside be chosen?',
      options: ['Yes', 'No'],
      answer: 1,
      why: 'Children of a disabled container are disabled.',
    },
  },
  {
    slug: 'splitcontainer',
    topic: 'c403-u4-t11',
    control: { name: 'split', type: 'SplitContainer' },
    preview: 'split',
    props: [P.int('SplitterDistance', 100, 60, 180, 'SplitterMoved')],
    actions: [],
    events: events('SplitterMoved', { SplitterMoved: 'SplitterEventArgs' }),
    ...handlers({ SplitterMoved: { say: (v) => `Left panel: ${v.SplitterDistance}`, cs: out('"Left panel: " + split.SplitterDistance') } }),
    setup: [
      '{c} = new SplitContainer { Location = new Point(12, 12), Size = new Size(280, 90), BorderStyle = BorderStyle.FixedSingle };',
      'Controls.Add({c});',
    ],
    checks: [['set:SplitterDistance=140', 'set:SplitterDistance=140', 'set:SplitterDistance=60', 'set:SplitterDistance=180']],
    explanation: 'SplitterDistance is the width of the left panel. Every real change of the splitter raises SplitterMoved.',
    explore: ['Move the splitter with the property.'],
    mistakes: [{ title: 'Adding controls to the SplitContainer itself', text: 'Add them to Panel1 or Panel2.' }],
    predict: {
      question: 'Which property gives the size of Panel1?',
      options: ['SplitterWidth', 'SplitterDistance', 'Panel1MinSize'],
      answer: 1,
      why: 'The distance of the splitter from the left or top.',
    },
  },
  {
    slug: 'tabcontrol',
    topic: 'c403-u4-t12',
    control: { name: 'tabs', type: 'TabControl' },
    preview: 'tabs',
    props: [{ name: 'NameEntered', kind: 'bool', def: false, cs: 'nameEntered = {v};' }],
    runtime: { Page: 0 },
    fields: ['private bool nameEntered;'],
    restore: (v) => [`{c}.SelectedIndex = ${v.Page};`],
    reads: { Page: '{c}.SelectedIndex' },
    actions: [
      {
        id: 'tab',
        label: 'Click a tab',
        choices: () => ['Student', 'Marks', 'Summary'],
        run: (v, a) => {
          const i = ['Student', 'Marks', 'Summary'].indexOf(a);
          if (i < 0 || i === v.Page) return {};
          if (i === 2 && !v.NameEntered) return { events: [{ event: 'Selecting' }], result: 'Enter a name first' };
          return { values: { Page: i }, events: [{ event: 'Selecting' }, { event: 'SelectedIndexChanged' }] };
        },
        cs: (_v, a) => `Check.ClickTab({c}, ${['Student', 'Marks', 'Summary'].indexOf(a)});`,
      },
    ],
    events: events('Selecting SelectedIndexChanged', { Selecting: 'TabControlCancelEventArgs' }),
    handler: (e, v) => (e === 'SelectedIndexChanged' ? `Page: ${['Student', 'Marks', 'Summary'][Number(v.Page)]}` : null),
    handlerCs: (e) =>
      e === 'Selecting'
        ? 'if (e.TabPageIndex == 2 && !nameEntered)\n{\n    e.Cancel = true;\n    lblResult.Text = "Enter a name first";\n}'
        : out('"Page: " + tabs.SelectedTab!.Text'),
    setup: [
      '{c} = new TabControl { Location = new Point(12, 12), Size = new Size(280, 90) };',
      'foreach (string page in new[] { "Student", "Marks", "Summary" }) {c}.TabPages.Add(new TabPage(page));',
      'Controls.Add({c});',
    ],
    checks: [['act:tab=Summary', 'act:tab=Marks', 'act:tab=Marks', 'set:NameEntered=true', 'act:tab=Summary', 'act:tab=Student']],
    explanation:
      'Selecting runs before the page changes and can cancel it. SelectedIndexChanged runs only after a change that was allowed.',
    explore: ['Click Summary before and after NameEntered is ticked.'],
    mistakes: [{ title: 'Validating in SelectedIndexChanged', text: 'The page has already changed by then.' }],
    predict: {
      question: 'Selecting sets e.Cancel = true. Is SelectedIndexChanged raised?',
      options: ['Yes', 'No'],
      answer: 1,
      why: 'The change never happens.',
    },
  },
  {
    slug: 'tablelayoutpanel',
    topic: 'c403-u4-t13',
    control: { name: 'txtName', type: 'TextBox' },
    preview: 'table',
    props: [
      { name: 'TableWidth', kind: 'int', def: 240, min: 160, max: 300, cs: '{c}.Parent!.Width = {v};', read: '{c}.Parent!.Width' },
      {
        name: 'LabelColumn',
        kind: 'int',
        def: 70,
        min: 50,
        max: 120,
        cs: '((TableLayoutPanel){c}.Parent!).ColumnStyles[0].Width = {v};',
        read: '((TableLayoutPanel){c}.Parent!).ColumnStyles[0].Width',
      },
    ],
    runtime: { Width: 164 },
    reads: { Width: '{c}.Width' },
    cascade: (_n, v) => {
      const width = Number(v.TableWidth) - Number(v.LabelColumn) - 6;
      return { values: { Width: width }, events: [{ event: 'SizeChanged' }] };
    },
    actions: [],
    events: events('SizeChanged'),
    ...handlers({ SizeChanged: { say: (v) => `Text box width: ${v.Width}`, cs: out('"Text box width: " + txtName.Width') } }),
    setup: [
      'TableLayoutPanel table = new TableLayoutPanel { Location = new Point(12, 12), Size = new Size(240, 40), ColumnCount = 2 };',
      'table.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, 70));',
      'table.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100));',
      '{c} = new TextBox { Anchor = AnchorStyles.Left | AnchorStyles.Right };',
      'table.Controls.Add(new Label { Text = "Name", AutoSize = true }, 0, 0);',
      'table.Controls.Add({c}, 1, 0);',
      'Controls.Add(table);',
    ],
    checks: [['set:TableWidth=300', 'set:TableWidth=160', 'set:LabelColumn=100', 'set:LabelColumn=50', 'set:TableWidth=240']],
    explanation:
      'The first column has a fixed width and the second takes the remaining percentage, so an anchored text box follows the table.',
    explore: ['Widen the table, then widen the label column.'],
    mistakes: [{ title: 'No percent column', text: 'Without one, the extra width is not shared as expected.' }],
    predict: {
      question: 'The table grows by 60 pixels. Which column grows?',
      options: ['The absolute column', 'The percent column', 'Both equally'],
      answer: 1,
      why: 'Percent columns share the remaining space.',
    },
  },
  {
    slug: 'dock',
    topic: 'c403-u4-t13',
    control: { name: 'btnItem', type: 'Button' },
    preview: 'dock',
    props: [{ name: 'Dock', kind: 'enum', def: 'DockStyle.None', options: DOCKS, cs: '{c}.Dock = {v};', read: '"DockStyle." + {c}.Dock' }],
    runtime: { ...docked('DockStyle.None', 220) },
    reads: boundsReads,
    cascade: (_n, v) => {
      const b = docked(String(v.Dock), 220);
      // Windows Forms first restores the undocked bounds and then applies the new edge.
      const original = docked('DockStyle.None', 220);
      return { values: b, events: [...moved(v, original), ...moved({ ...v, ...original }, b), { event: 'DockChanged' }] };
    },
    actions: [],
    events: events('LocationChanged SizeChanged DockChanged'),
    ...handlers({ DockChanged: { say: (v) => `${v.Dock}`, cs: out('"DockStyle." + btnItem.Dock') } }),
    setup: [
      'Panel host = new Panel { Location = new Point(12, 12), Size = new Size(220, 100), BackColor = Color.White };',
      '{c} = new Button { Text = "Item", Location = new Point(10, 10), Size = new Size(80, 30) };',
      'host.Controls.Add({c});',
      'Controls.Add(host);',
    ],
    checks: [
      ['set:Dock=DockStyle.Top', 'set:Dock=DockStyle.Bottom', 'set:Dock=DockStyle.None'],
      ['set:Dock=DockStyle.Left', 'set:Dock=DockStyle.Right', 'set:Dock=DockStyle.Fill', 'set:Dock=DockStyle.None'],
    ],
    explanation:
      'Dock glues a control to one edge of its container or fills it. Setting None again restores the earlier position and size.',
    explore: ['Try every DockStyle and read Left, Top, Width and Height in the log.'],
    mistakes: [{ title: 'Expecting Location to work while docked', text: 'A docked control is positioned by its container.' }],
    predict: {
      question: 'Which value makes the button cover the whole panel?',
      options: ['Top', 'Fill', 'None'],
      answer: 1,
      why: 'Fill takes all the remaining space.',
    },
  },
  {
    slug: 'anchor',
    topic: 'c403-u4-t13',
    control: { name: 'btnOk', type: 'Button' },
    preview: 'anchor',
    props: [
      { name: 'Anchor', kind: 'enum', def: ANCHORS[0], options: ANCHORS, cs: '{c}.Anchor = {v};', read: 'Check.Anchors({c}.Anchor)' },
      { name: 'PanelWidth', kind: 'int', def: 200, min: 200, max: 300, cs: '{c}.Parent!.Width = {v};', read: '{c}.Parent!.Width' },
    ],
    runtime: { Left: 110, Width: 80, Applied: 200 },
    reads: { Left: '{c}.Left', Width: '{c}.Width' },
    cascade: (name, v) => {
      if (name !== 'PanelWidth') return {};
      const delta = Number(v.PanelWidth) - Number(v.Applied);
      const right = String(v.Anchor).includes('Right');
      const left = String(v.Anchor).includes('Left');
      const next = {
        Left: Number(v.Left) + (right && !left ? delta : 0),
        Width: Number(v.Width) + (right && left ? delta : 0),
        Applied: Number(v.PanelWidth),
      };
      return {
        values: next,
        events: [
          ...(next.Left !== v.Left ? [{ event: 'LocationChanged' }] : []),
          ...(next.Width !== v.Width ? [{ event: 'SizeChanged' }] : []),
        ],
      };
    },
    restore: (v) => [`{c}.Left = ${v.Left};`, `{c}.Width = ${v.Width};`],
    actions: [],
    events: events('LocationChanged SizeChanged'),
    ...handlers({
      LocationChanged: { say: (v) => `Left: ${v.Left}`, cs: out('"Left: " + btnOk.Left') },
      SizeChanged: { say: (v) => `Width: ${v.Width}`, cs: out('"Width: " + btnOk.Width') },
    }),
    setup: [
      'Panel host = new Panel { Location = new Point(12, 12), Size = new Size(200, 100), BackColor = Color.White };',
      '{c} = new Button { Text = "OK", Location = new Point(110, 60), Size = new Size(80, 30) };',
      'host.Controls.Add({c});',
      'Controls.Add(host);',
    ],
    checks: [
      ['set:PanelWidth=260', 'set:Anchor=AnchorStyles.Top | AnchorStyles.Right', 'set:PanelWidth=300', 'set:PanelWidth=240'],
      [
        'set:Anchor=AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right',
        'set:PanelWidth=280',
        'set:Anchor=AnchorStyles.Bottom | AnchorStyles.Right',
        'set:PanelWidth=200',
      ],
    ],
    explanation:
      'Anchor keeps the distance to the chosen edges. With Right the button moves with the right edge; with Left and Right it stretches.',
    explore: ['Choose an anchor, then widen the panel.'],
    mistakes: [{ title: 'Changing Anchor to move a control', text: 'Anchor matters only when the container is resized.' }],
    predict: {
      question: 'Anchored to Left and Right, the panel grows by 40. What happens to the button?',
      options: ['It moves 40 to the right', 'It becomes 40 wider', 'Nothing'],
      answer: 1,
      why: 'Both distances are kept, so the width grows.',
    },
  },
  {
    slug: 'text-editor',
    topic: 'c403-u4-t06',
    control: { name: 'txtEditor', type: 'TextBox' },
    preview: 'editor',
    props: [P.bool('WordWrap', true)],
    runtime: { Dialog: '', Pending: '', Text: '', File: 'untitled', Modified: false },
    fields: [...FILES_FIELD, 'private string currentFile = "untitled";', 'private bool modified;'],
    methods: [
      'private void New()\n{\n    if (modified && MessageBox.Show("Discard the changes?", "New file", MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) return;\n    txtEditor.Clear();\n    currentFile = "untitled";\n    modified = false;\n    lblResult.Text = "New file";\n}',
      'private void LoadSample(string name)\n{\n    txtEditor.Text = files[name];\n    currentFile = name;\n    modified = false;\n    lblResult.Text = "Opened " + name;\n}',
      'private void Open()\n{\n    using OpenFileDialog dialog = new OpenFileDialog { Title = "Open a sample file" };\n    if (dialog.ShowDialog(this) == DialogResult.OK) LoadSample(Path.GetFileName(dialog.FileName));\n    else lblResult.Text = "Open cancelled";\n}',
      'private void SaveSample(string name)\n{\n    files[name] = txtEditor.Text;\n    currentFile = name;\n    modified = false;\n    lblResult.Text = "Saved " + name;\n}',
      'private void Save()\n{\n    using SaveFileDialog dialog = new SaveFileDialog { Title = "Save the sample file" };\n    if (dialog.ShowDialog(this) == DialogResult.OK) SaveSample(Path.GetFileName(dialog.FileName));\n    else lblResult.Text = "Save cancelled";\n}',
    ],
    restore: (v) => [`{c}.Text = ${literal(String(v.Text))};`, `currentFile = ${literal(String(v.File))};`, `modified = ${v.Modified};`],
    reads: { Text: '{c}.Text', File: 'Check.Field<string>(form, "currentFile")', Modified: 'Check.Field<bool>(form, "modified")' },
    actions: [
      {
        id: 'type',
        label: 'Type at the end',
        typed: true,
        run: (v, a) =>
          a ? { values: { Text: String(v.Text) + a, Modified: true }, events: [...a].map(() => ({ event: 'TextChanged' })) } : {},
        cs: (_v, a) => `{c}.Select({c}.TextLength, 0);\nKit.Type({c}, ${literal(a)});`,
      },
      {
        id: 'new',
        label: 'File > New',
        run: (v): Change =>
          v.Modified
            ? {
                values: { Dialog: 'Yes|No', Pending: 'new' },
                dialog: { title: 'New file', message: 'Discard the changes?', kind: 'Question', buttons: ['Yes', 'No'] },
              }
            : {
                values: { Text: '', File: 'untitled' },
                events: v.Text ? [{ event: 'TextChanged' }] : [],
                result: 'New file',
              },
        cs: (v) => (v.Modified ? '' : '((Button)Kit.Find("btnNew")).PerformClick();'),
      },
      openAct('open', 'File > Open...', () => ({
        title: 'Open a sample file',
        message: 'Sample files held in memory',
        kind: 'File',
        buttons: ['marks.txt', 'notes.txt', 'Cancel'],
      })),
      openAct('save', 'File > Save As...', () => ({
        title: 'Save the sample file',
        message: 'Choose a name',
        kind: 'File',
        buttons: ['notes.txt', 'copy.txt', 'Cancel'],
      })),
      answerAct(
        (v, a): Change => {
          if (v.Pending === 'new')
            return a === 'Yes'
              ? {
                  values: { Text: '', File: 'untitled', Modified: false },
                  events: v.Text ? [{ event: 'TextChanged' }] : [],
                  result: 'New file',
                }
              : {};
          const saving = v.Pending === 'save';
          if (a === 'Cancel') return { result: saving ? 'Save cancelled' : 'Open cancelled' };
          if (saving) return { values: { File: a, Modified: false }, result: `Saved ${a}` };
          const text = SAMPLES[a];
          return {
            values: { Text: text, File: a, Modified: false },
            events: text === v.Text ? [] : [{ event: 'TextChanged' }],
            result: `Opened ${a}`,
          };
        },
        (v, a) => {
          if (v.Pending === 'new') return `Kit.Dialog(() => ((Button)Kit.Find("btnNew")).PerformClick(), DialogResult.${a});`;
          const saving = v.Pending === 'save';
          if (a === 'Cancel') return cancel(saving ? 'btnSave' : 'btnOpen');
          return `Check.Invoke(form, "${saving ? 'SaveSample' : 'LoadSample'}", ${literal(a)});`;
        },
      ),
    ],
    events: events('TextChanged'),
    handler: () => null,
    handlerCs: () => '// LoadSample and New reset the flag after this handler runs\nmodified = true;',
    setup: [
      '{c} = new TextBox { Multiline = true, Location = new Point(12, 12), Size = new Size(280, 60) };',
      'Controls.Add({c});',
      ...addButton('btnNew', 'New', 80, 'New()'),
      ...addButton('btnOpen', 'Open...', 108, 'Open()'),
      ...addButton('btnSave', 'Save As...', 136, 'Save()'),
    ],
    checks: [
      ['act:type=Hi', 'act:new', 'act:answer=No', 'act:new', 'act:answer=Yes', 'act:new'],
      [
        'act:open',
        'act:answer=marks.txt',
        'act:type=!',
        'act:save',
        'act:answer=copy.txt',
        'act:open',
        'act:answer=Cancel',
        'act:save',
        'act:answer=Cancel',
        'act:new',
      ],
    ],
    walkthrough: [
      { op: '', title: 'An empty editor', text: 'The file is untitled and nothing has been modified.' },
      {
        op: 'act:type=Plan',
        title: 'Type some text',
        text: 'Each character raises TextChanged and the editor remembers that the text was modified.',
      },
      { op: 'act:new', title: 'Ask before discarding', text: 'New would lose the text, so a question is shown first.' },
      { op: 'act:answer=No', title: 'Keep the text', text: 'Answering No leaves everything as it was.' },
      { op: 'act:save', title: 'Open the Save dialog', text: 'The dialog only asks for a name.' },
      { op: 'act:answer=copy.txt', title: 'Save', text: 'The program writes the text and clears the modified flag.' },
      { op: 'act:new', title: 'New without a question', text: 'Nothing is unsaved, so the editor clears at once.' },
      { op: 'act:open', title: 'Open the Open dialog', text: 'Choose a sample file.' },
      { op: 'act:answer=notes.txt', title: 'Read the file', text: 'The text, the file name and the flag are updated together.' },
    ],
    explanation:
      'This is the flow of a small text editor: remember whether the text changed, ask before discarding it, and let dialogs supply only names. A dictionary stands for the disk.',
    explore: [
      'Follow the walkthrough, then try the same steps yourself.',
      'Cancel a Save and check whether the text is still marked as modified.',
    ],
    mistakes: [{ title: 'Forgetting to reset the modified flag', text: 'After saving or loading, the text is not unsaved work.' }],
    predict: {
      question: 'Text was typed but not saved and the user chooses New. What should happen?',
      options: ['Clear at once', 'Ask before discarding', 'Close the program'],
      answer: 1,
      why: 'Unsaved work must not be lost silently.',
    },
  },
];
