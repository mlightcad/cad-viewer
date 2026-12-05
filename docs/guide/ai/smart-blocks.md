---
title: Smart Blocks
---

# Smart Blocks

Doors, columns, axis bubbles and equipment symbols often repeat in a drawing, but they are drawn as loose lines, arcs and text rather than blocks. Smart Blocks offers two ways to turn this repeated geometry back into blocks:

- **Search and Convert**: select one sample, find every identical copy in the drawing, and convert them together.
- **Detect and Convert**: select nothing, scan the whole drawing for groups of repeated geometry, and convert them group by group.

After conversion, one symbol has a single block definition, and rotated, mirrored or scaled copies are block references. Later changes only need to edit the block definition, and counting, selecting and copying become easier; single-line text that differs between copies (room numbers, tags) becomes block attributes.

**Drawings recovered from PDF benefit especially from Smart Blocks.** PDF has no concept of blocks, so when a PDF drawing is recovered as DWG/DXF, each original block arrives as a set of loose lines, arcs and text: selecting a door selects one of its lines, and copying, moving or editing means handling each entity separately, which also inflates the object count. Use one door, column or equipment symbol as the sample and **Search and Convert** finds all copies split from the same block and restores them; if you do not know which symbols the drawing contains, **Detect and Convert** scans the whole drawing and lists every group of repeated geometry. The block references and attributes come back, and the object count drops noticeably.

Smart Blocks runs entirely in the browser, uses no LLM or cloud recognition service, and never uploads the drawing; it works even when no AI model is configured.

## Opening the commands

- On the ribbon, in the **AI** tab's **Smart Blocks** group, click **Search and Convert** or **Detect and Convert**.
- The **Insert** tab's **Block** group has the same two buttons.
- Type `bsearch` or `bdetect` on the command line.

Both commands open a tab in the tool palette (**Search** or **Detection**) that can sit alongside panels such as Layers and Properties. The ribbon and command line are available only in Write mode.

## Search and Convert

Use it when you know what a symbol looks like and want to replace all of its copies with a block.

### 1. Select a sample

Select **all geometry and text** of one copy — for a door, its frame, leaf and number. Selecting a window around the whole symbol is safest, so no part is missed.

- If objects are already selected when the command runs, that selection is used.
- If nothing is selected, the command line prompts you to select objects.
- Objects on locked layers are not selected.
- Objects that cannot be matched (dimensions, images, tables, leaders) are ignored, and the command line reports how many were skipped.

### 2. Review the results

The command searches automatically and opens the **Search** tab:

| Area           | Description                                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Preview        | Thumbnail of the sample, the number of selected objects and the number of instances found, e.g. “47 instances found, 47 included” |
| Search options | Collapsible filters, see the table below                                                                                          |
| Instance list  | One row per copy, showing the instance number, rotation/mirroring/scale and the text of that copy                                 |
| Bottom         | **Convert to block…** and **Cancel**                                                                                              |

Instances are sorted from left to right, then bottom to top. If “No other instances were found” appears, relax the search options or convert the selection alone.

### 3. Adjust the search options

| Option          | Default | Description                                                                                  |
| --------------- | ------- | -------------------------------------------------------------------------------------------- |
| Rotated         | On      | Copies rotated by any angle still count as the same object                                   |
| Mirrored        | On      | Flipped copies still count, for example a door that swings the other way                     |
| Scaled          | Off     | Uniformly enlarged or reduced copies still count                                             |
| Same layer      | On      | Every shape in a copy must be on the same layer as the matching shape in the sample          |
| Existing blocks | Off     | Also list references of identical existing blocks as instances                               |
| Text variations | On      | Single-line text may differ between copies and becomes attributes; when off, text must match |

**Text variations** appears only when the selection contains single-line text.

Every option change runs the search again and restores all instances to included.

### 4. Choose the instances

- Check or clear a row to include or exclude an instance.
- Click a row to zoom to that instance; use the arrows above the list to step through instances.
- Click a copy in the drawing to include or exclude it as well.
- **Include all** selects every instance at once.

Excluded copies stay unchanged and are not converted.

### 5. Convert to a block

Click **Convert to block…**:

| Area               | Description                                                                                                                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Target             | **New block** or **Existing block**                                                                                                                                                                                                                                 |
| New block          | Enter a block name                                                                                                                                                                                                                                                  |
| Existing block     | Choose an existing block. Blocks with the same geometry as the sample are marked “(same geometry)”; rotation and scale are matched automatically. Other blocks need a rotation angle and scale                                                                      |
| Insertion point    | Origin of the block, by default the center of the selected geometry. Enter X/Y, click **Pick** to specify a point in the drawing, or click **Center** to restore the default. Hidden for a same-geometry existing block, because placement is matched automatically |
| Attributes         | Listed when the copies' text differs. Set the attribute **Tag** and **Prompt** for each varying text; its sample value is shown on the left                                                                                                                         |
| Objects to convert | **The selection and the N instances found**, or **Selection only**                                                                                                                                                                                                  |

On confirmation, the selected objects and every included instance are replaced by references of the new block (or the existing block). Each attribute uses that copy's own text content and position, so numbers stay where they were. Text that is identical in every copy stays as plain text in the block definition.

## Detect and Convert

Use it when you do not know which repeated content the drawing contains and want to scan the whole drawing first. Detection needs no selection.

### 1. Set the detection options

Open the **Detection** tab, adjust the options, then click **Detect**.

| Option          | Default | Description                                                                                                                                    |
| --------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Rotated         | On      | Copies rotated by any angle still count as the same object                                                                                     |
| Mirrored        | On      | Flipped copies still count as the same object                                                                                                  |
| Scaled          | Off     | Uniformly enlarged or reduced copies still count as the same object                                                                            |
| Same layer      | On      | Every shape in a copy must be on the same layer as the matching shape                                                                          |
| Text variations | On      | Single-line text may differ between copies and becomes attributes on conversion                                                                |
| Min. instances  | 2       | A group is listed only when at least this many copies (including the original) are found. Raising it keeps only objects that repeat more often |
| Min. savings    | 10      | A group is kept only when conversion removes at least this many objects. Savings = instances × (objects per instance − 1)                      |
| Max. objects    | 64      | Most objects one copy may contain; detection stops growing at this size                                                                        |

The **(i)** icon next to each option explains it in more detail. Set **Min. savings** to 0 to list every repetition; lower **Max. objects** to skip large, complex repeats.

### 2. Run detection

After you click **Detect**, the panel shows “Searching the drawing for repeated objects…” and the number of groups found so far. The time depends on the drawing size, and large drawings may take a while. Click **Stop** at any time; stopping discards the results of this run, so adjust the options and detect again.

When detection finishes, groups are sorted by savings, largest first.

### 3. Review the groups

Each group shows:

- A thumbnail and an editable **Block name** (default `Block1`, `Block2`, …).
- The number of instances and objects per instance, e.g. “49 instances × 24 objects”.
- The layers the group uses.
- An **Attributes** tag when single-line text differs between instances and will become attributes.

Click a row to highlight all instances of the group and zoom to the representative; clicking an object in the drawing also selects its group. **Select all** checks every group.

### 4. Inspect one group

Click the eye button at the right of a row (**Review and convert this group…**) to open the **Search** tab and inspect the group with the full search-and-convert workflow:

- Objects that belong to other groups start excluded, so converting this group does not break them.
- You can change search options, include or exclude instances one by one, and see each instance's text.
- Click **Cancel** to return to the detection list without converting.
- Click **Convert to block…** to convert the group; it is then removed from the list.

### 5. Convert in bulk

For groups you have confirmed, convert them directly in the list:

1. Edit the block name in each row if needed. A name cannot be empty, duplicated in this run, or already used by another block. An invalid name shows an error in the row.
2. Check the groups to convert.
3. Click **Convert selected (N)**.

Each group becomes its own new block, and the command line reports how many groups were converted into how many block references. Converted groups disappear from the list, and the list updates automatically if other groups no longer hold.

## Conversion results

- Each converted symbol becomes a new block definition, and its loose geometry is replaced by one or more block references.
- Single-line text that differs between instances becomes block attributes, keeping the value and position of the original text.
- Text that is the same in every instance stays as plain text in the block.
- Search and Convert can also convert into an existing block definition.
- The whole conversion — including all groups of one bulk run — is one undo step; press `Ctrl+Z` once to restore.

## Differences between the two commands

|                      | Search and Convert                                                             | Detect and Convert                                              |
| -------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Starting point       | Select one sample first                                                        | No selection needed                                             |
| Scope                | Copies identical to the sample, optionally including existing block references | Any group of repeated geometry in the whole drawing             |
| Matching             | Exact geometric matching                                                       | Finds repeated groups automatically, then verifies each exactly |
| Best for             | A known symbol you want to replace in bulk                                     | Not knowing what repeats, so scan the whole drawing first       |
| Result               | One block                                                                      | Many groups, one block each                                     |
| Options              | Search options                                                                 | Search options and three thresholds                             |
| Per-group inspection | The search already targets the current group                                   | Use the eye button to enter the search-and-convert workflow     |

## Supported objects

Smart Blocks matches lines, arcs, circles, 2D polylines, 3D polylines, ellipses, splines, hatches, solids/traces, points, single-line text, MText and block references.

Dimensions, images, tables, leaders and similar objects cannot be matched:

- Search and Convert ignores them in the selection and reports it on the command line.
- Detect and Convert never includes them in a repeated group.

MText must read exactly the same as in the other copies and never becomes an attribute. Only single-line text can become attributes.

## Tips

- **Start with a simple symbol that repeats often**; verify one group before converting in bulk.
- **Select or detect complete symbols**, including text and small parts, or matches may be incomplete.
- **For PDF-imported drawings, turn off “Same layer”**: the import usually assigns layers by color, so one symbol is spread across several layers.
- **Turn on “Scaled” when copies differ in size**; if no copy is flipped or rotated, turn off “Mirrored” or “Rotated” to narrow the search.
- **Use “Text variations” to keep number differences**: room numbers, axis labels and similar text become attributes; when off, only copies with identical text count as the same symbol.
- **Tune the thresholds for large drawings**: if detection finds nothing, lower **Min. instances** and **Min. savings**, or raise **Max. objects**.
- Save or back up important drawings before converting, and afterwards check block names, attribute values and the included/excluded instances.

## Troubleshooting

| Symptom                                                 | Cause and fix                                                                                                                                                           |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Search and Convert says “No other instances were found” | The copies differ or the options are too strict. Try turning on **Scaled**, turning off **Same layer**, or check whether the text differs                               |
| The selected objects are ignored                        | The selection contains unsupported objects such as dimensions, images or tables; keep only matchable geometry                                                           |
| Text did not become an attribute                        | The text is identical in every instance, **Text variations** is off, or the text is MText                                                                               |
| Some copies were not found                              | The geometry differs, the copies are on different layers while **Same layer** is on, sizes differ while **Scaled** is off, or the instance count is below the threshold |
| Detection found no repeated groups                      | Lower **Min. instances** and **Min. savings**, raise **Max. objects**, or check the rotation/mirror/scale/layer options                                                 |
| Detection found too many low-value groups               | Raise **Min. savings** or **Min. instances** to filter out groups with few repetitions                                                                                  |
| The drawing looks wrong after conversion                | Check the included instances, block names and attributes; press `Ctrl+Z` to undo and convert again                                                                      |
| A block name shows an error                             | Names cannot be empty, duplicated, already used by another block, or contain characters AutoCAD rejects                                                                 |
| Only one copy should be converted                       | Search and Convert: choose **Selection only** under **Objects to convert**; in both commands, exclude the other instances in the list                                   |
