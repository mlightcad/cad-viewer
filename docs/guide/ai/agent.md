---
title: CAD Agent
---

# CAD Agent

The CAD Agent is an AI agent embedded in the viewer. You describe what you need in natural language, and it queries, modifies or draws in the currently open drawing directly, and can also rebuild 2D CAD geometry from a sketch, screenshot, photo or floor plan. Unlike [scripts](../script/overview), where you write the code yourself, the CAD Agent chooses and calls CAD tools on its own — you only need to check the result.

## Opening the panel

- On the ribbon, in the **AI** tab's **Agent** group, click **Agent**.
- Type `agent` on the command line.
- The panel opens as a tab in the tool palette and can be displayed alongside panels such as Layers and Properties; running the command again switches to that tab.

## First use

1. Open [AI Model Settings](./model-settings), add at least one model and enter an API key.
2. Choose a model at the bottom of the panel. The list is grouped by provider and shows only configured models.
3. Query-only requests also work in read-only mode; modifying and drawing require switching to **Write** mode.
4. Describe your request in the input box and press Enter to send.

## Panel layout

| Area         | Description                                                                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title bar    | Open suggested tasks, model settings, start a new chat, or close the panel                                                                                |
| Message area | Shows the conversation, tool call summaries, drawing verification results and error messages                                                              |
| Input box    | Enter your request. Enter sends, Shift+Enter inserts a line break; typing while the CAD Agent is busy queues the message until the current reply finishes |
| Bottom-left  | Choose the Agent mode, switch models, view context usage                                                                                                  |
| Bottom-right | Attach a reference image, send a message, or stop the current request                                                                                     |

## What it can do

The sections below list common tasks by purpose, each with an example prompt you can send directly. Most of them come from the built-in suggested tasks in the panel; click the copy button in the top-right corner of a card to copy one, or adapt it to your drawing before sending.

### Extract information

Query the drawing's content and organize it as text without modifying the graphics.

<AiPromptCard
  title="Drawing overview"
  prompt="Summarize the open drawing: extents, unit system if detectable, layer list, and a short description of what the drawing appears to contain. Query the drawing — do not redraw."
/>

<AiPromptCard
  title="Extract text & title block"
  prompt="Extract all readable text from the open drawing, including title-block fields if present. Group by layer or area when helpful, and list the values clearly."
/>

<AiPromptCard
  title="List dimensions"
  prompt="Find dimension entities in the open drawing and list their measured values, associated text, and approximate locations. Summarize any obvious missing or inconsistent dimensions."
/>

### Statistics

Use summary queries to count what is in the drawing — useful for understanding its scale before deciding what to do next.

<AiPromptCard
  title="Entity counts"
  prompt="Count entities in the open drawing by type and by layer. Prefer summary queries (counts / per-block stats) over dumping every entity. Present a compact table or bullet summary."
/>

<AiPromptCard
  title="Layer usage report"
  prompt="Report on layers in the open drawing: name, on/off, freeze, color, linetype, and approximate entity count per layer. Flag empty, unused, or oddly named layers."
/>

### Modify an existing drawing

You can move, delete and organize entities as you ask. Changes run as CAD script transactions and can be undone like any other edit.

<AiPromptCard
  title="Organize by layer"
  prompt="Propose and apply a sensible layer organization for the open drawing (e.g. walls, doors, text, dimensions, furniture). Move misplaced entities onto appropriate layers and create missing layers if needed. Explain what you changed."
/>

<AiPromptCard
  title="Clean up drawing"
  prompt="Inspect the open drawing for common cleanup issues (zero-length geometry, duplicate overlapping entities where detectable, empty text, unused layers) and fix what is safe to fix. Summarize actions taken and anything left for manual review."
/>

### Create geometry

Draw lines, circles, arcs, polylines, splines, hatches, text and various dimensions from a text description. The more precisely you specify dimensions, units, position and layers, the more accurate the result.

<AiPromptCard
  title="Draw dimensioned rectangle"
  prompt="Draw a closed rectangle 1000 × 600 (drawing units) with the lower-left corner at (0, 0). Add horizontal and vertical dimensions for width and height. Use clear layers for geometry and dimensions."
/>

<AiPromptCard
  title="Create a title block"
  prompt="Create a simple A3-style title block in model space (or paper space if already set up): outer frame, title, drawing number, scale, date, and drawn-by fields with placeholder text. Keep geometry on a dedicated layer."
/>

### Draw from a reference image

Click the paperclip button to the right of the input box to add one or more images (sketch, screenshot, scan, photo, floor plan), then describe your request. You can also paste images directly into the input box.

<AiPromptCard
  title="Draw from reference image"
  prompt="I will attach a reference image (sketch, screenshot, or plan). Analyze it carefully, then reconstruct the intended 2D CAD geometry with correct proportions, layers, and dimensions where visible. Ask only if a critical size is ambiguous."
/>

<AiPromptCard
  title="Redraw image as editable CAD"
  prompt="I will attach an image of a drawing (scan, photo, or screenshot). Redraw it as editable CAD: calibrate each view from the readable dimensions, draw geometry, dimensions and text on standard layers, and when done, explain any dimensions you still could not confirm and the assumptions you made."
/>

The built-in “Redraw image as editable CAD” task also attaches more complete requirements, including the redraw profile, pixel-to-CAD calibration, known / scaled / inferred / unreadable evidence tags, and a validate → draw → inspect → compare workflow. You can pick that task directly and then adapt it to your image.

When you ask it to draw from an image, a dedicated redraw workflow runs:

- The CAD Agent first analyzes the drawing type, number of views, readable dimensions and units before it starts drawing.
- If the image has an obvious sheet border or title block, it first asks whether to include it, and only then calls the drawing tools.
- Readable dimensions become known constraints; the rest is inferred from calibration, symmetry and drafting conventions. After drawing, it compares the result with the reference image pixel by pixel and reports coverage, deviation and unresolved assumptions.
- Dimensions it cannot read are not guessed at random; they are stated in the result.

For better results, use clear, front-facing images with sufficient resolution, and state the units (for example, millimeters) and key dimensions. Without a scale reference, the result can only be drawn to the image's proportions and the real-world size cannot be guaranteed.

### Review a drawing

Check drafting quality and layer standards, and list issues by severity; unless you ask otherwise, it only fixes clear and safe issues.

<AiPromptCard
  title="Drafting quality review"
  prompt="Review the open drawing for drafting quality issues: inconsistent text heights, dimensions that may not match geometry, overlapping annotations, entities on layer 0 that should be elsewhere, and incomplete views. List findings by severity; fix only clear, safe issues unless I ask otherwise."
/>

<AiPromptCard
  title="Layer naming check"
  prompt="Review layer names, colors, and usage against common CAD conventions. Suggest a clearer naming scheme and optionally rename/recolor layers after summarizing the proposed changes."
/>

### Suggested tasks

Clicking the suggested tasks button in the title bar opens the list of common tasks, grouped into Extract, Statistics, Modify, Create and Review; the examples above come from these built-in tasks. Clicking a task fills its full prompt into the input box, where you can edit it before sending. Image-related tasks are in the “Create” group. These tasks are a quick way to see what the CAD Agent can do.

## Agent mode

The bottom-left corner of the input box switches between two modes. The mode is saved in the current browser.

| Mode           | Features                                                                                                                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Simple         | Default. Faster; prefers measure-API self-checks, with optional screenshot checks; does not verify with vision automatically.                                                                                                         |
| High inference | For complex tasks. After each drawing round, compares the result with your request or reference image using a screenshot and a vision model, and keeps revising if it does not pass, up to 5 rounds. Requires an image-capable model. |

High inference mode shows drawing verification messages, including verification passed, issues found, verification skipped or verification error. It is slower and consumes more tokens; for simple, well-defined tasks, Simple mode is enough.

## Reference images and vision models

- The paperclip button is only available when the current model accepts image input. Images added while the model does not accept them are cleared.
- You can add several images at once and remove them one by one before sending.
- If you send only images without text, a default prompt is used, asking the CAD Agent to draw the drawing from the images.
- Images and drawing screenshots consume context; complex images use up context faster.

## Context usage

The ring below the input box shows an estimate of the current conversation's context usage. Click the ring to see the percentage used, the token counts, and the share taken by the system prompt, tool definitions, images and the conversation.

The value is estimated locally from the model's context window; it is not a hard provider limit. When usage approaches the limit, start over with **New chat**; otherwise earlier messages may be truncated.

## Messages and tool calls

- On each round the CAD Agent may call one or more CAD tools. Messages show a summary of the tool calls and the number that failed; you can copy the input and output of a tool call to help troubleshoot.
- You can copy the assistant's reply, or edit a message you sent earlier and send it again.
- While a request is being processed, you can click the stop button to interrupt it.
- **New chat** clears the current conversation and context but does not undo drawing changes that were already made. To undo them, use `Ctrl+Z`.

## Tips

- State units, dimensions, counts and target layers explicitly; when dimensions are missing, say that proportions may be inferred.
- Handle complex drawings in steps: draw the main body first, then add details, or switch to high inference mode.
- Content generated by the CAD Agent may be inaccurate; check key dimensions and layers before applying it.
- Save or back up important drawings before modifying them.

## FAQ

| Symptom                                                      | Cause and fix                                                                                                                             |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Prompted to configure an API key first                       | The current model has no usable key. Open [AI Model Settings](./model-settings), enter one and save.                                      |
| The paperclip button is unavailable                          | The current model does not accept image input. Switch to an image-capable model.                                                          |
| High inference mode is unavailable                           | The current model does not accept image input, or no vision model is configured.                                                          |
| Message says the drawing is in read-only mode                | Modifying and drawing require Write mode; query-only requests are unaffected.                                                             |
| Request error                                                | The error card shows the cause. Check the API URL, key, network and provider status, then send again.                                     |
| Results are inaccurate                                       | Add dimensions, units and layer requirements, or switch to a more capable model and high inference mode, and check the tool call results. |
| The conversation gets slower or reports insufficient context | Click **New chat** to start a new conversation.                                                                                           |

## Data and privacy

The CAD Agent's requests go directly from your browser to the provider you configured in AI Model Settings. The conversation, drawing information and attached images are all sent to that provider as part of the request; API keys are stored in the local browser and do not pass through MLightCAD's servers. Choose a trusted provider according to your drawing's confidentiality requirements.
