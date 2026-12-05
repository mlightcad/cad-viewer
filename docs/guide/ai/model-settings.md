---
title: AI Model Settings
---

# AI Model Settings

MLightCAD's AI features share a single model configuration: the CAD Agent uses it to understand your requests and to generate and check drawings, while PDF text recognition (`pdftext`) also uses it to read text when the local glyph dictionary cannot. Before using these features, add at least one model provider and enter a working API key.

The configuration is stored in the current browser's local storage. It is not written into drawings and is not sent to MLightCAD's servers. API keys are saved encrypted; after switching browsers or clearing browser data you need to configure it again.

## Opening model settings

- On the ribbon, in the **AI** tab's **AI Model** group, click **Model Settings**.
- Type `llmsettings` on the command line.
- In the [CAD Agent](./agent) panel, click the gear button in the top-right corner.

## Model in use

The **Model in use** dropdown at the top of the dialog lists every configured model:

- The **CAD Agent** chat uses this model.
- **PDF text recognition (OCR)** uses it when the current model accepts image input; otherwise it uses the first image-capable model you configured. If none of the configured models accepts images, OCR is unavailable and the dialog shows a hint.

Switching models is saved immediately; you do not need to click **Save** again.

## Providers

The **Providers** area on the left has two tabs. Before adding a provider, confirm its API URL, protocol and model IDs — the provider supplies this information.

### Third-party providers

Common providers are built in; enter an API key to use them:

| Provider             | Description                                          |
| -------------------- | ---------------------------------------------------- |
| DeepSeek             | Official DeepSeek API                                |
| DeepSeek VL (vision) | OpenAI-compatible vision API, SiliconFlow by default |
| OpenAI               | Official OpenAI API                                  |
| Anthropic            | Official Anthropic API                               |

Steps:

1. Select a provider under **Provider**.
2. Enter the key in **API Key**. The key is stored only in the local browser.
3. Under **Custom settings** you can change the **Base URL**; leave it blank to use the provider's default.
4. Verify the models in the **Model catalog** on the right, or click **Fetch available models** to read the model list from the API.
5. Click **Save**.

When self-hosting DeepSeek VL, change the **Base URL** to your local service address, for example `http://127.0.0.1:8000/v1`.

### Custom model API

Use this to connect a relay, a self-hosted service, or any other endpoint compatible with the OpenAI / Anthropic protocol:

1. Switch to the **Custom model API** tab.
2. Under **Custom provider**, select an existing custom provider, or click **+ New custom API**.
3. Fill in the provider information:
   - **Provider ID**: an identifier that starts with a lowercase letter and contains only lowercase letters, digits and hyphens. It uniquely identifies the provider in requests and cannot be changed after creation.
   - **Display name**: the name shown in the dialog.
   - **Base URL**: the endpoint URL. Most gateways need `/v1`, for example `https://ai-api.example.com/v1`; a host-only URL is completed automatically.
   - **API protocol**: choose the protocol the endpoint actually supports; see the table below.
   - **API Key**: the key required to access the endpoint.
4. Add models in the **Model catalog** on the right, then click **Create provider** or **Save**.

| API protocol            | When to use                                                |
| ----------------------- | ---------------------------------------------------------- |
| OpenAI Chat Completions | Most OpenAI-compatible services; the default               |
| OpenAI Responses        | OpenAI or compatible gateways that offer the Responses API |
| Anthropic Messages      | Anthropic and compatible endpoints                         |

A saved custom provider can be deleted with **Delete provider** in the bottom-left corner. Deleting also removes its API key and model catalog, so you need to create it again.

## Model catalog

The **Model catalog** on the right determines which models the current provider can use:

- The **Image** checkbox means the model accepts image input. Drawing from an image, high inference mode and PDF text recognition all require at least one image-capable model.
- Click **Add model** to enter a **Model ID** manually and set whether it accepts images.
- Click the delete button next to a model to remove it. Each provider must keep at least one model to be saved.
- Click **Fetch available models** to read the model list from the API; you can search, select all, then click **Apply** to adopt it. If fetching fails, add models manually.
- After changing a built-in provider's model catalog, click **Restore defaults** to bring back the built-in list.

The model ID must exactly match the name in the provider's documentation, or requests will fail.

## Saving and applying

- Changes to providers, API keys and model catalogs take effect after you click **Save** (**Create provider** for a new custom provider).
- If there are unsaved changes and you click **Close**, you are asked first whether to discard them.
- After saving, the CAD Agent and PDF text recognition use the new configuration on their next request.

## FAQ

| Symptom                                                                 | Cause and fix                                                                                                                 |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Cannot send messages; prompted to configure an API key                  | The current provider has no API key yet. Enter one and click **Save**.                                                        |
| Fetching available models failed: cannot connect                        | Network issue, or the endpoint does not allow cross-origin browser requests (CORS). Check the URL, or add model IDs manually. |
| Fetching available models failed: HTTP 401 / 403                        | The API key or URL is incorrect. Check it and retry.                                                                          |
| Message says there is no image-capable model                            | Add and enable an image-capable model (tick **Image**); otherwise OCR and high inference mode are unavailable.                |
| Message says the Provider ID is already in use or has an invalid format | Use a new ID that starts with a lowercase letter and contains only lowercase letters, digits and hyphens.                     |
| High inference mode is still unavailable after saving                   | The current model does not accept image input. Switch to an image-capable model.                                              |

::: tip
Model requests go directly from your browser to the endpoint you configured and do not pass through MLightCAD's servers. If you use a relay or a self-hosted service, make sure the endpoint allows cross-origin browser requests, and assess for yourself the risk of sending drawing data to that provider.
:::
