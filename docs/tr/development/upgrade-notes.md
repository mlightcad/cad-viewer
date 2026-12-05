---
title: 'Sürüme Göre Yükseltme Değişiklikleri'
---

# Sürüme Göre Yükseltme Değişiklikleri

Bu sayfa `@mlightcad/cad-simple-viewer`, `@mlightcad/cad-editor` ve ilgili paketlerin genel API ve modül yükseltme değişikliklerini sürümlere göre kaydeder. Paket grubunun tamamını hedef sürüme yükseltme adımları için [Senkron Yükseltme Kılavuzu](./upgrade-guide) sayfasına bakın.

## En son sürüm: Seçenekler, PICKBOX ve varsayılan gezinme kalitesi

::: info İsteğe bağlı HTML görüntüleyici ana bilgisayar köprüsü
Dışa aktarılan çevrimdışı HTML görüntüleyiciler, üst uygulamaya gömmek için origin doğrulamalı bir `postMessage` köprüsüne katılabilir. `AcApHtmlExportOptions` / HTML dışa aktarıcısına `hostBridge: { parentOrigin }` geçirin (yalnızca kesin `http:` / `https:` origin). Tek başına dışa aktarımda seçeneği atlayın; davranış önceki gibi kalır. Ana bilgisayar başarılı bağlantıdan sonra yerleşik çevrimdışı araç çubuğunu gizlemek için `?toolbar=host` ekleyebilir. Bkz. [HTML Görüntüleyici Ana Bilgisayar Köprüsü](./html-viewer-host-bridge).
:::

::: info PDF kağıt Layout çizimi ve model alanı Smart sığdırma
Kağıt alanı PDF sayfaları, sayfa ayarında **kağıt boyutu** varsa AutoCAD Plot Area = Layout gibi işlenir (MediaBox `plotPaperSize`’tan, 1:1 kağıt birimleri, orijin layout `(0,0)`). `LAYOUT.plotsettings` içe aktaran `@mlightcad/libredwg-web` / `@mlightcad/libredwg-converter` gerekir. Kağıt boyutu yoksa kümelenmiş çizilebilir kapsam kullanılır (başlık bloklarını kırpan eski 1,5× görünüm penceresi INSERT süzgeci kaldırıldı).

`AcExPdfExportOptions.modelSpaceFit` artık `'display' | 'extents' | 'smart'`. **`'extents'`** gerçek geometrik birleşimdir (AutoCAD Extents). **`'smart'`** eski aykırı küme davranışıdır ve **varsayılandır** (yanlış adlandırılmış eski varsayılan `'extents'` yerine geçer). Eski `'extents'` adı altında kümeye güveniyorsanız açıkça `'smart'` geçin.
:::

::: info Write modunda Auto, ekran dışı kayıtlı model görünümlerinden geri düşer
`openViewMode` **atlanıp** Write modu Saved’e çözümlendiğinde (demodaki **Auto**), model alanı VPORT `*ACTIVE` dönüştürülmüş çizim sınırlarının **tamamen dışında**ysa geometri hazır olduktan sonra bu sınırlara yeniden çerçevelenir. `openViewMode: AcApOpenViewMode.Saved` açıkça verilirse ekran dışı olsa bile kayıtlı görünüm korunur. Read/Review varsayılanları (Extents) değişmez. Bkz. [Simple CAD Viewer’ı entegre etme](./integrate-simple-cad-viewer.md#viewer-options).
:::

::: info `PICKBOX` AutoCAD yükseklik anlamıyla hizalanır
Bu değişikliği içeren sürümden itibaren (eşleşen `@mlightcad/data-model` gerekir) `PICKBOX`, AutoCAD ile aynı anlamda nesne seçim hedefinin **tam yüksekliğidir** (piksel); yarı boyut değildir. Varsayılan **10**’dan AutoCAD’in **3**’üne değişir (aralık **0–50**). Seçenekler iletişim kutusu önizlemesi, artı imleç seçim kutusu ve seçim isabet yarıçapı (`selectionBoxSize` = `PICKBOX / 2`) bu değeri izler. Eski yarı boyut yorumuyla büyük bir `PICKBOX` kaydettiyseniz yükseltmeden sonra yeniden ayarlayın.
:::

::: info Kaydırma/yörüngenin varsayılanı tam ayrıntıdır
Bu değişikliği içeren sürümden itibaren **`AcApSettings.navigationQuality`** varsayılanı **`quality`**’dir (önceden `performance`); böylece orta düğmeyle kaydırırken tüm ayrıntılar korunur. Performans / Dengeli, hareket sırasında sırasıyla 6 / 3 pikselden küçük nesneleri gizlemeye devam eder. Seçenekler → Görüntü ile durum çubuğu Orbit menüsü aynı üç kademeli denetimi paylaşır.

Eski her zaman sadeleştirme varsayılanına bağlı ana bilgisayarlar:

- `AcApSettingManager.instance` öğesine ilk erişimden önce `configure({ defaults: { navigationQuality: 'performance' } })` çağırın.
- Önizleme derlemesindeki `isNavigationLodEnabled` kullanımını kaldırın; kayıtlı değerler yüklemede temizlenir.
  :::

::: info Yapılandırılabilir fare atamaları
Bu sürüm ayrıca `AcApSettings.mouseBindings` ayarını ekler. Yerleşik hareketler önceki denetimleri korur. Tam bir `AcApSettings` nesnesi oluşturan kod `mouseBindings` eklemelidir; örneğin `mouseBindings: acapDefaultMouseBindings()`. `Partial<AcApSettings>` kullanan kodun değişmesi gerekmez. Ana bilgisayarlar kısmi varsayılanları `configure` öğesine vermeden önce `acapResolveMouseBindings` ile doğrulayabilir. Kaydedilmiş fare tercihleri ana bilgisayar varsayılanlarından önceliklidir; iletişim kutusunda yerleşik varsayılanlar geri yüklenip kaydedildiğinde bunlar kullanıcı tercihi olur.
:::

## 1.8.2: Gezinme ve UCS tercihleri

Bu sürüm `AcApSettings.navigationQuality` tercihini ve `AcApSettingManager.configure({ defaults })` ile ana bilgisayar varsayılanlarını ekler. Mevcut ana bilgisayarlar için geçiş gerekmez: yerleşik varsayılanlar otomatik uygulanır, kullanıcı tercihleri ana bilgisayar varsayılanlarına öncelik verir ve `AcTrView2d` içindeki yeni serbest yörünge yöntemleri eklemelidir. Ana bilgisayar varsayılanlarını `AcApSettingManager.instance` öğesine ilk erişimden önce yapılandırın. Sonraki varsayılan değişikliği için yukarıdaki **Kaydırma/yörüngenin varsayılanı tam ayrıntıdır** notuna da bakın.

::: info Ayar taşıma
Eski mantıksal `navigationPerformance` ayarı otomatik olarak `navigationQuality` ayarına taşınır (`true` → `'performance'`, `false` → `'quality'`) ve kullanımdan kaldırılan `ucsIconVisible` / `ucsIconOpacity` anahtarları kaldırılır. Kullanıcıların `localStorage` verisini elle temizlemesi gerekmez.
:::

::: info ViewCube gezinme, UCS gösterimi ve arayüz komutları
Bu sürüm AutoCAD tarzı ViewCube 3D gezinme (26 tıklanabilir yüz / kenar / köşe, sürükleyerek yörünge, SW izometrik görünüme dönüş) ekler, `AcTrView2d` içine `canOrbit`, `isFreeOrbit` ve `setFreeOrbitEnabled` gibi artımlı API'ler ekler ve görünüm eğikken UCS simgesinde Z eksenini gösterir.

`@mlightcad/cad-simple-viewer` ayrıca `COMMANDLINE` / `COMMANDLINEHIDE`, `RIBBON` / `RIBBONCLOSE` ve `SHORTCUTTOOLBAR` / `SHORTCUTTOOLBARHIDE` komutlarını kaydeder ve salt okunur `RIBBONSTATE` sistem değişkenini ekler (her zaman `isShowRibbon` ile senkron tutulur).

`isShowShortCutToolbar` artık yalnızca el tipi cihazlarda, `isShowViewCubeCompass` ise yalnızca masaüstü tarayıcılarda geçerlidir; ikisi de görüntü alanı genişliği yerine cihaz türüne göre değerlendirilir. Mevcut host'ların taşınması gerekmez.
:::

## 1.8.1: Görsel stiller ve gölgeleme

::: info `SHADEMODE` / `VSCURRENT`
Bu sürüm `SHADEMODE` (takma ad `SHADE`) ve `VSCURRENT` (takma ad `VS`) komutlarını kaydeder; alt ağ çizimini `2Dwireframe` / `3Dwireframe` / `Gouraud` arasında değiştirir ve `@mlightcad/cad-simple-viewer` içine `AcApVisualStyleService` ile `ACAP_MESH_VISUAL_STYLE_PRESETS` ekler. Görsel stil çizimin `ACAD_VISUALSTYLE` sözlüğüne ve etkin görüntü alanının `renderMode` değerine yazılır ve DXF üzerinden gidiş-dönüş yapar.

Tarama arka plan rengi `HPBACKGROUNDCOLOR` artık görüntüleyici, PDF ve HTML dışa aktarımında korunur. Bu sürümde host API'sinde kırıcı değişiklik yoktur; `data-model` / `libredwg-converter` / `libredwg-web` birlikte `1.16.9` / `3.16.9` / `0.9.6` sürümlerine yükseltilir.
:::

## 1.8.0: Eklenti arayüzü, PDF içe/dışa aktarma, gruplar ve diziler

::: info Eklenti arayüzü `AcApUiRegistry` üzerinden gelir
Bu değişikliği içeren sürümden itibaren, bir eklentiye ait şerit grupları, Dosya → Dışa Aktar satırları, basit UI araç çubuğu düğmeleri ve palet sekmeleri o eklentinin `/register` modülü tarafından **`AcApUiRegistry`** ile bildirilir. Barındıran yalnızca kayıtlı olanı çizer. Kurulu olmayan paket arayüz eklemez.

Geçiş:

- `@mlightcad/cad-editor` artık aracı, model ayarları, betik, PDF, HTML veya SVG düğmelerini kendisi tutmaz. `@mlightcad/cad-pdf-plugin/register`, `@mlightcad/cad-html-plugin/register` ve `@mlightcad/cad-svg-plugin/register` paketlerini, aracı / LLM / betik / PaddleOCR gibi dinamik `import()` ile yükler. Düzenleyiciyi paketlerken bu belirteçleri external bırakın.
- `store.features` bayrakları (`agentPlugin`, `llmPlugin`, `paddleOcrPlugin`, `scriptPlugin`) kaldırıldı.
- Eklenti `/register` içinden `AcApUiRegistry.register` çağırır: şerit grupları, `file.export` menü satırları, palet `mount` işlevi ve yerel dizgiler. Düğme `/register` çalışır çalışmaz görünür. Ağır modül komutta yüklenir.
- Basit UI dışa aktarma menüsünü ve ek araç çubuğu düğmelerini aynı kayıttan kurar. Elle yazılmış aracı ve betik düğmelerini kaldırın.
- `setAgentPaletteOpener` ve `setCadScriptPaletteOpener`, kayıt palet kimliklerini açmayan barındıranlar için durur. `cad-editor` ve basit UI bu kimlikleri kendisi açar.
- `chtml` ve `cpdf`, `cad-html-plugin` ile `cad-pdf-plugin` içindeki çerçevesiz iletişim kutularını açar. Tarayıcıda bu komutları `/register` kaydeder; onayda eklenti `-chtml` / `-cpdf` ile yüklenir. Arayüzsüz ana bilgisayarlar `dialog: false` geçirir, böylece `chtml` ve `cpdf` komut satırı istemi olarak kalır. Vue iletişim kutuları `MlExportHtmlDlg` / `MlExportPdfDlg` ve düzenleyicideki komut sınıfları kaldırıldı.
  :::

::: info Basit UI `cad-simple-viewer` içine alındı
Bu değişikliği içeren sürümden itibaren **`@mlightcad/cad-simple-ui-plugin` kaldırıldı**. Araç çubuğu, dock sekmeleri ve varsayılan `AcApPaletteHost` artık **`@mlightcad/cad-simple-viewer`** içindedir. `simpleUi` (varsayılan açık); `cad-editor` / CLI için `simpleUi: false`. `@mlightcad/cad-simple-viewer/find` alt yolu kaldırıldı; bulma API’lerini `@mlightcad/cad-simple-viewer` üzerinden import edin. `/simple-ui` ve `/find` alt yolları kaldırıldı.
:::

::: info Dock paneli chrome’u `cad-simple-viewer`’a taşındı
Düz DOM **dock paneli chrome’u** (`AcUiDockPanel`) **`@mlightcad/cad-simple-viewer`** içindedir. Yerleşik simple UI bu dock’a sekme içeriğini (katmanlar / bul / inceleme / ölçümler) monte eder ve `AcApPaletteHost` kaydeder; `cad-editor` Vue araç paleti host’unu kaydeder.

Geçiş:

- `AcUiDockPanel` vb. `@mlightcad/cad-simple-viewer`’dan import edin.
- i18n anahtarları **`main.dockPanel.*`** altındadır.
- Host yokken `AcApPaletteService.open` gerçek `AcUiDockPanel` kullanır (sağ dock / telefon sheet).
- Adlandırılmış sekmeler: `AcApPaletteService.openNamedTab` / `ACAP_PALETTE_NAMED_TAB` — **kayıtlı host gerekir** (adlandırılmış sekmeler için dock yedek yolu yok). Hostlanan `HTMLElement` panelleri hâlâ `AcApPaletteService.open` kullanır.
  :::

::: info Yerel PaddleOCR (`@mlightcad/cad-paddleocr-plugin`)
Bu değişikliği içeren sürümden itibaren konak uygulamalar, parçalanmış PDF metnini tarayıcıda OCR etmek için **`@mlightcad/cad-paddleocr-plugin`** kurabilir (`pdftext` / PDF içe aktarma OCR). `AcApTextRecognitionService` içinde `paddleocr` tanıyıcısını kaydeder; Wasm ve ONNX modelleri yalnızca ilk OCR isteğinde yüklenir. PDF içe aktarma «Patlatılmış metni tanı» listesi her _kullanılabilir_ OCR seçeneğini gösterir: yerel PaddleOCR ve yapılandırılmış her görüntü destekli LLM **modeli** (ör. `kkidc — model-id`); sağlayıcı başına tek satır değil.

Geçiş:

- `@mlightcad/cad-paddleocr-plugin` kurun ve `registerLazyLlmPlugin` **öncesinde** `registerLazyPaddleOcrPlugin` çağırın; okunamayan satırlar görüntü LLM’ine düşer. Paket kuruluysa `@mlightcad/cad-editor` bunu kendisi yapar.
- ONNX Runtime Web wasm dosyalarını aynı kökenden sunun (demolar `./vendor/onnxruntime/` kullanır) ve `wasmPaths` geçin.
- Belirli bir tanıyıcının kayıtlı olup olmadığını `AcApTextRecognitionService.has(id)` ile kontrol edebilirsiniz (ör. `paddleocr` varken LLM’in «OCR yapılandırılmadı» ipucunu atlayın).

```ts
import { registerLazyPaddleOcrPlugin } from '@mlightcad/cad-paddleocr-plugin/register'
import { registerLazyLlmPlugin } from '@mlightcad/cad-llm-plugin/register'

registerLazyPaddleOcrPlugin(pluginManager, {
  wasmPaths: './vendor/onnxruntime/'
})
registerLazyLlmPlugin(pluginManager)
```

:::

::: info Paylaşılan yapay zekâ modeli ayarları (`@mlightcad/cad-llm-plugin`)
Bu değişikliği içeren sürümden itibaren LLM sağlayıcı ayarları `@mlightcad/cad-agent-plugin` paketinden yeni **`@mlightcad/cad-llm-plugin`** paketine taşınır; böylece CAD Ajanı ve `pdftext` metin tanıma (OCR) aynı yapılandırmayı paylaşır. Yeni paket **LLMSETTINGS** komutunu ve UI çatısından bağımsız bir ayar iletişim kutusunu (`@mlightcad/cad-editor` içindeki AI şerit sekmesinden de açılır) ekler; `@mlightcad/cad-simple-viewer` ise herhangi bir özelliğin iletişim kutusunu açabilmesi veya görüntü destekli bir modelin yapılandırılıp yapılandırılmadığını denetleyebilmesi için `AcApLlmSettingsService` ekler.

Ana uygulamaları taşıma:

- `@mlightcad/cad-llm-plugin` paketini kurun (artık `@mlightcad/cad-agent-plugin` için bir peer bağımlılığıdır) ve `registerLazyAgentPlugin` yanında `registerLazyLlmPlugin` çağırın. Paket kuruluysa `@mlightcad/cad-editor` bunu kendisi yapar.
- `registerLazyAgentPlugin` artık bir metin tanıyıcı kaydetmez. Tanıyıcının kimliği artık `cad-llm` (önceden `cad-agent`) ve `registerLazyLlmPlugin` tarafından kaydedilir. `acapAgentRecognizeText` / `cleanRecognizedText` artık `@mlightcad/cad-llm-plugin` içindeki `acapLlmRecognizeText` / `acapLlmCleanRecognizedText` adlarını taşır.
- Ajan panelindeki gömülü ayar kartının yerini iletişim kutusu alır; dişli düğmesi LLMSETTINGS komutunu açar.
- Kaydedilmiş ayarlar korunur: `localStorage` anahtarı `cad-agent-plugin.llm-config` değişmedi.
- Kullanılan model yalnızca metin destekliyorsa OCR, yapılandırılmış ilk görüntü destekli modeli kullanır.

```ts
import { registerLazyAgentPlugin } from '@mlightcad/cad-agent-plugin/register'
import { registerLazyLlmPlugin } from '@mlightcad/cad-llm-plugin/register'

registerLazyLlmPlugin(pluginManager)
registerLazyAgentPlugin(pluginManager)
```

:::

::: info PDF içe aktarma: `ipdf` artık `PDFIMPORT` / `-PDFIMPORT`
Bu değişikliği içeren sürümden (1.8.0) itibaren `@mlightcad/cad-pdf-plugin` içindeki PDF içe aktarma komutu AutoCAD'deki adları kullanır:

- **PDFIMPORT**, dosya seçildikten sonra bir **PDF İçe Aktar** iletişim kutusu (`AcUiPdfImportDialog`) açar: önizlemeli sayfa, ekleme noktası (X/Y veya ekranda), ölçek ve mod (Çizimi kurtar / PDF görünümünü koru).
- **-PDFIMPORT**, `ipdf` komutunun komut satırı istemlerini (sayfa, **Ölçek** ve **Mod** seçenekli ekleme noktası) korur. Sınıfı `AcApImportPdfPromptCmd`'dir.

Geçiş: `ipdf` artık yok. `executeCommand('ipdf')` çalıştırıp istemleri yanıtlayan betikler `-pdfimport` kullanmalıdır; kendi şeridini çizen ana uygulamalar `pdfimport` kullanmalıdır (cad-editor şerit öğesi kimliği artık `cmd-pdfimport`). Komut açıklamaları `command.ACAD.ipdf` yerine `command.ACAD.pdfimport` / `command.ACAD.-pdfimport`, istem metinleri `jig.ipdf` yerine `jig.pdfimport` altındadır (iletişim kutusu metinleri `jig.pdfimport.dialog` altında). `AcApPdfImportConvertor.importFromFilePicker` artık iletişim kutusunu gösterir; `importFromCommandLine` istem akışıdır.
:::

::: info Akıllı Bloklar: Ara ve Dönüştür (`BSEARCH`)
Bu değişikliği içeren sürümden itibaren `@mlightcad/cad-simple-viewer` **-BSEARCH** komutunu kaydeder; `@mlightcad/cad-editor` araç paletinde Ara ve Dönüştür sekmesi (bulunan örneklerin listesi) ve Bloğa Dönüştür iletişim kutusuyla **BSEARCH** (diğer adı `BCONVERT`) ekler (şeritte Ekle ve AI sekmeleri).

Şekil eşleştirme `@mlightcad/cad-pdf-plugin` paketinden `@mlightcad/cad-simple-viewer` paketine taşındı. İçe aktarmaları taşıyın:

| `@mlightcad/cad-pdf-plugin` (kullanımdan kalktı)                           | `@mlightcad/cad-simple-viewer`                                                   |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `findPdfShapeMatches`                                                      | `acedFindShapeMatches`                                                           |
| `applyPdfAffine`                                                           | `acedApplyAffine2d`                                                              |
| `pdfEntityToFeature`                                                       | `acedEntityToShapeFeature(entity, id, { matchLayer: false })`                    |
| `PdfMatchFeature` / `PdfAffine` / `PdfShapeMatch` / `PdfShapeMatchOptions` | `AcEdShapeFeature` / `AcEdAffine2d` / `AcEdShapeMatch` / `AcEdShapeMatchOptions` |

Eski adlar kullanımdan kalkmış diğer adlar olarak çalışmaya devam eder. Metin `kind` alanından `label` alanına taşındı. `@mlightcad/cad-pdf-plugin` içindeki `pdfblock` komutu kaldırıldı; bunun yerine `BSEARCH` / `-BSEARCH` kullanın (PDF içe aktardıktan sonra katman eşleştirmeyi kapatın — PDF katmanları renge göredir).
:::

::: info AutoCAD grupları (`GROUP` / `PICKSTYLE` / `GROUPDISPLAYMODE`)
Bu değişikliği içeren sürümden itibaren `@mlightcad/cad-simple-viewer` **GROUP**, **-GROUP**, **UNGROUP** ve **GROUPEDIT** komutlarını kaydeder; `PICKSTYLE` `1` veya `3` iken seçimi genişletir; seçilebilir gruplar için `GROUPDISPLAYMODE` tutamaçlarını uygular. `@mlightcad/cad-editor` **CLASSICGROUP** (Nesne Gruplama iletişim kutusu) ve Giriş → Gruplar şerit panelini ekler.

`PICKSTYLE` (0–3, varsayılan `1`) ve `GROUPDISPLAYMODE` (0–2, varsayılan `2`) sistem değişkenlerini kaydeden `@mlightcad/data-model` gerekir. İlişkili tarama ortak seçimi (`PICKSTYLE` 2/3), `AcDbHatch` üzerindeki tarama ↔ sınır soft-pointer’larını (DXF 97/330) genişletir.
:::

::: info İlişkili tarama soft-pointer’ları (DXF 71 / 97 / 330)
Bu değişikliği içeren sürümden itibaren `@mlightcad/data-model`, `AcDbHatch` üzerinde yol başına kaynak sınır id’lerini (`pathSourceIds` / `setPathSourceIds`) saklar, DXF grup **71** / **97** / **330** ile gidiş-dönüş yapar ve bağlı sınır değişince `AcDbDatabase.hatchAssociationIndex` ile döngüleri yeniden oluşturur (son kaynak silinince ilişkisizleştirir). `AcApHatchCmd` seçili sınırlardan ilişkili tarama oluştururken kaynak id’lerini ekler; kaynak eşlemesi olmayan nokta seçimi ilişkisiz kalır.
:::

::: info İlişkisel diziler (`ARRAY` / `ARRAYRECT` / `ARRAYPOLAR` / `ARRAYPATH` / `ARRAYEDIT` / `ARRAYCLOSE`)
Bu değişikliği içeren sürümden itibaren `@mlightcad/data-model`, `object/assoc/` altında ObjectARX tarzı bir ilişkisel çerçeve ekler (`AcDbAssocNetwork`, `AcDbAssocAction`, `AcDbAssocDependency`, `AcDbAssocArrayActionBody`, dikdörtgen / kutupsal / yol parametreleri). İlişkisel diziler hâlâ anonim bir `*U` bloğunun `AcDbBlockReference`’ı olarak çizilir; eylem gövdesi parametreleri sahiplenir ve değerlendirmede öğe dönüşümlerini yeniden oluşturur.

`@mlightcad/cad-simple-viewer` **ARRAY**, **-ARRAY**, **ARRAYRECT**, **ARRAYPOLAR**, **ARRAYPATH**, **ARRAYEDIT** ve **ARRAYCLOSE** komutlarını kaydeder (takma ad `AR` → `ARRAY`). Varsayılanlar: **`ARRAYASSOCIATIVITY`** (`0` / `1`, varsayılan `1`), **`ARRAYTYPE`** (`0` dikdörtgen / `1` yol / `2` kutupsal, varsayılan `0`), salt okunur **`ARRAYEDITSTATE`** (`0` / `1`, varsayılan `0`; host `setArrayEditState` kullanır). ARRAYEDIT Source uygulanana kadar ARRAYCLOSE dizi düzenleme durumunda olmadığını bildirir. İlişkisel dizide EXPLODE bağımsız yaprak varlıklar üretir ve eylem grafiğini kaldırır; dizi tutamaçları sütun / satır / öğe sayısını ayarlar. `@mlightcad/cad-editor` Giriş → Değiştir’e **Dizi** açılır menüsü (dikdörtgen / kutupsal / yol) ekler.

Ana bilgisayar geçişi:

- `@mlightcad/data-model`’i (ve DWG açıyorsanız `libredwg-converter`’ı) `@mlightcad/cad-simple-viewer` / `@mlightcad/cad-editor` ile birlikte yükseltin — görüntüleyici yazma komutlarının sonunda `AcDbAssocManager.evaluateTopLevelNetwork` çağırır.
- Yeni genel API’ler: `AcDbAssocArray.createArray` / `AcDbAssocArrayActionBody.createInstance`, `acdbAllocateAnonymousUserBlockName` ve `AcDbCurve` üzerindeki `getPointAtDist` / `getFirstDeriv`.
- **DWG notu:** LibreDWG henüz ilişkisel nesneleri gidiş-dönüş yapamayabilir; DWG’den açılan bir dizi eylem gövdesi olmadan düz INSERT gibi görünebilir. DWG içe aktarma genişletilene kadar ilişkisel dizi kalıcılığı için DXF’yi tercih edin.
  :::

::: info `cad.view.capturePreview` seçim önizlemesi
Bu değişikliği içeren sürümden itibaren `CadSession.capturePreview` tek bir `longSide` sayısı yerine bir seçenek nesnesi alır:

```ts
capturePreview?(options?: {
  longSide?: number
  selection?: boolean
}): Promise<CaptureDrawingPreviewResult>
```

Betikte `cad.view.capturePreview({ longSide?, selection? })` kullanın. `cad.selection.replace(ids)` sonrasında `selection: true` geçmek, seçili nesneleri ENTPREVIEW ile aynı batch önizleme yolundan çıkarır (sahne sınırlarıyla çerçeveleme; veritabanı `geometricExtents` değil) ve PNG’yi araç sonucuna ekler. Boş seçim `reason: 'no-selection'` döner. Görüntüleyici olmayan `createDatabaseSession` önizlemeleri atlamaya devam eder.
:::

::: info `cad.view.capturePreview` katman önizlemesi
Bu değişikliği içeren sürümden itibaren `CadCapturePreviewOptions` içine `layers?: string | string[]`, `CaptureDrawingPreviewFailure` içine `'no-layers'` eklenir:

```ts
cad.view.capturePreview({ layers: ['WALL', 'DOOR'], longSide: 1024 })
```

Yalnızca bu katmanlardaki model alanı geometrisi çizilir (INSERT yalnızca bu katmanlardaki parçalarıyla katkıda bulunur) ve görüntü tüm çizim yerine katmanların birleşik sınırlarına göre kadrajlanır. Katman adları büyük/küçük harf duyarsızdır; bilinmeyen adlar komut dosyası çalışırken hata fırlatır; `layers`, `selection: true` ile birlikte kullanılamaz. `normalizeCadCapturePreviewOptions` artık `NormalizedCadCapturePreviewOptions` döndürür (`layers` yinelenmeyen bir `string[]`). Özel `CadSession.capturePreview` uygulamaları `options.layers` değerini işlemeli ya da `reason: 'no-layers'` döndürmelidir. Görüntüleyici uygulaması yeni `AcApEntityPreviewConvertor.captureLayers(layerNames, longSide)` işlevini kullanır.
:::

::: info Hafif dosya açma giriş ekranı girişi
**1.8.0** sürümünden itibaren `@mlightcad/cad-simple-viewer`, açılış sayfaları için DocManager’sız bir alt yol sunar. **`acuiCreateFileOpenSession`** (tembel `createDocManager` + otomatik açma / `attachSourcesTo`) tercih edin. Çizimleri kendiniz açtığınızda (ör. Vue `MlCadViewer`) `AcUiFileOpenLanding` kullanın:

```ts
import { acuiCreateFileOpenSession } from '@mlightcad/cad-simple-viewer/file-open-panel'
```

Ana sayfa / dosya seçicide kullanın; tam görüntüleyici bir çizim açılana kadar tembel kalsın. Vue düzenleyici karşılığı, `MlCadViewer` mount etmeden i18n için `@mlightcad/cad-editor/locale` yoludur.

Tam anlatım: [Dosya Açma Paneli](./file-open-panel). Bulut kaynağı sözleşmeleri: [Veri Kaynağı Eklentisi](./data-source-plugin).
:::

::: warning Paket adı değişti: `@mlightcad/cad-viewer` → `@mlightcad/cad-editor`
**1.8.0** sürümünden itibaren, adının gerçek işlevini yansıtması için `@mlightcad/cad-viewer` paketinin adı `@mlightcad/cad-editor` olarak değiştirildi.

- **Eski paket artık güncellenmiyor.** `@mlightcad/cad-viewer` 1.7.x'te kalır ve registry'de bundan sonra yeni sürümü yayınlanmaz; bu nedenle `pnpm add @mlightcad/cad-viewer@1.8.0` 404 hatası verir. Bu, projenin durdurulduğu anlamına gelmez — yalnızca yeni adı kullanın.
- **API'de hiçbir değişiklik yok.** Yalnızca paket adı ve üretilen dosya adları değişti; `MlCadViewer`, `i18n` ve diğer dışa aktarımlar ile kullanımları aynıdır.
- **Adı, diğer paketlerle aynı sürüme geçerken bir defada değiştirin:**

```diff
  {
    "dependencies": {
-     "@mlightcad/cad-viewer": "1.7.8",
+     "@mlightcad/cad-editor": "1.8.0",
      "@mlightcad/cad-simple-viewer": "1.8.0"
    }
  }
```

```diff
- import { MlCadViewer, i18n } from '@mlightcad/cad-viewer'
+ import { MlCadViewer, i18n } from '@mlightcad/cad-editor'
```

CDN dosyalarını sürüme göre sabitliyorsanız (jsDelivr, unpkg, …) dosya adlarını da güncelleyin:

```diff
- https://cdn.jsdelivr.net/npm/@mlightcad/cad-viewer@1.7.8/dist/cad-viewer.js
- https://cdn.jsdelivr.net/npm/@mlightcad/cad-viewer@1.7.8/dist/cad-viewer.css
+ https://cdn.jsdelivr.net/npm/@mlightcad/cad-editor@1.8.0/dist/cad-editor.js
+ https://cdn.jsdelivr.net/npm/@mlightcad/cad-editor@1.8.0/dist/cad-editor.css
```

::: tip Depo adı değişmedi
GitHub deposu hâlâ [`mlightcad/cad-viewer`](https://github.com/mlightcad/cad-viewer); belge sitesi ve canlı demolar da mevcut yollarını koruyor. Yalnızca **npm paket adı** değişti, bu yüzden bu kılavuzdaki tüm depo ve issue bağlantıları geçerliliğini korur.
:::
:::

::: warning HTML dışa aktarma genel API’si yeniden adlandırıldı (`AcExHtml` / `acexHtml`)
**1.8.0** sürümünden itibaren `@mlightcad/cad-html-core` (`@mlightcad/cad-html-plugin` tarafından yeniden dışa aktarılır) genel türleri ve işlevleri, monorepodaki diğer katmanlarla aynı adlandırma kuralına uyarak `AcExHtml*` (türler) ve `acexHtml*` (işlevler) katman öneklerini kullanır.

Davranış değişmez; yalnızca sembol adları değişir. 1.7.x’ten yükseltirken import’ları güncelleyin:

```diff
  import {
-   type AcExSnapshot,
-   buildAcExPackage,
-   zipAcExPackageFiles,
-   unzipAcExPackageFiles,
-   packHtml,
-   packHtmlPackage
+   type AcExHtmlSnapshot,
+   acexHtmlBuildPackage,
+   acexHtmlZipPackageFiles,
+   acexHtmlUnzipPackageFiles,
+   acexHtmlPackHtml,
+   acexHtmlPackHtmlPackage
  } from '@mlightcad/cad-html-plugin'
```

Diğer HTML-core yardımcıları da aynı şekilde yeniden adlandırıldı (örneğin `captureAcExSavedViewExtents` → `acexHtmlCaptureSavedViewExtents`, `buildOsnapCatalog` → `acexHtmlBuildOsnapCatalog`). `AcApHtmlConvertor` ile `chtml` / `-chtml` gibi komut düzeyindeki API’ler etkilenmez. Geliştirme kılavuzlarındaki yeni adlar **1.8.0+** içindir; 1.7.x’te eski sembolleri kullanmaya devam edin.
:::

::: tip Betik host’u: gerçek ölçü varlıkları oluşturun (`drawDim*`)
**1.8.0-preview.2** sonrasındaki sürümden itibaren `@mlightcad/cad-script-core` içindeki `cad.edit.transaction` ölçü varlıkları oluşturabilir (önceden yalnızca anlık görüntü okunurdu):

- `drawDimAligned`, `drawDimLinear`, `drawDimDiameter`, `drawDimRadius`
- `drawDimAngular`, `drawDimArc`, `drawDimOrdinate`

Agent / betikler ölçüleri çizgi, ok ve metinle taklit etmemeli; bu API’leri kullanmalıdır. Çap/yarıçap `center` + `radius` kabul eder, böylece çember anlık görüntüsü doğrudan verilebilir. Ayrıntılar: [Betik API](../guide/script/api.md).
:::

::: tip Betik hostu: blok başına özet `cad.blocks` üzerinde
Bu değişikliği içeren sürümden itibaren `cad.blocks` her blok için `entityCount` / `typeCounts` meta verisi verir; tam `entities` dizisi gömmez. Sayımlarda bu alanları veya `count(pred)` kullanın. Anlık görüntüler `where` / `inBlock(id, pred)` ile — tüm uzay anlık görüntüsü ~500’de `too_many_matches` ile durur. `where` / `count` / `inBox` yalnızca model ve kağıt alanını tarar.
:::

::: info SVG File → Open
**1.8.0** sürümünden itibaren `.svg` dosyaları normal File → Open / `openDocument` / `openUrl` ile çizim olarak açılabilir. Dönüştürme yeni [`@mlightcad/cad-svg-converter`](https://github.com/mlightcad/cad-viewer/tree/main/packages/cad-svg-converter) paketindedir (yalnızca `@mlightcad/data-model`). `cad-editor` içindeki `initializeCadViewer` otomatik kaydeder; yalnızca `cad-simple-viewer` kullanıyorsanız başlangıçta bir kez `registerSvgConverter()` çağırın. Dışa aktarma hâlâ `cad-svg-plugin` içindeki `csvg`dir.
:::

::: info HTML/PDF dışa aktarma varsayılan olarak boş yerleşimleri atlar
Bu değişikliği içeren sürümden itibaren HTML ve PDF dışa aktarmaya **`exportEmptyLayouts`** (varsayılan **`false`**) eklenir. Yalnızca AutoCAD’in varsayılan `*Paper_Space` görüntü penceresini içeren kağıt alanı yerleşimleri, seçenek `true` yapılmadıkça atlanır. Yerleşimler dışa aktarılırken model alanı her zaman korunur.

Geçiş: Çıktıda boş kağıt sekmeleri istiyorsanız `exportEmptyLayouts: true` geçin (dışa aktarma iletişim kutusu anahtarı, `-chtml` / `-cpdf` istemi, betik `cad.file.saveHtml` / `savePdf` veya dışa aktarıcı CLI’deki `--export-empty-layouts`).
:::

::: info PDF dışa aktarma paylaşılan çekirdeğe ayrıldı (tarayıcı + Node)
**1.8.0** sürümünden itibaren PDF dışa aktarma, HTML dışa aktarma ile aynı katmanlamayı kullanır. Paylaşılan mantık `@mlightcad/cad-pdf-core` içindedir (seçenek modeli ve database → PDF hattı; `cad-simple-viewer` / DOM’a **bağımlı değildir**). Bunu iki ön uç kullanır:

| Paket                         | Rol                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------- |
| `@mlightcad/cad-pdf-plugin`   | Tarayıcıda `cpdf` / `-cpdf` / `pdfimport` (ve Vue dışa aktarma iletişim kutusu) |
| `@mlightcad/cad-pdf-exporter` | Node’da başsız DXF/DWG → PDF — **tarayıcı gerekmez**                            |

**Tarayıcı entegratörleri — büyük ölçüde aynı.** `cpdf` / `-cpdf` / `pdfimport`, `AcApPdfConvertor`, `AcApPdfExportOptions` ve `resolveAcApPdfExportOptions` kullanmaya devam edin. Yeni peer `@mlightcad/cad-pdf-core`’u eklentiyle aynı sürümde ekleyin.

**Kullanıcıyı etkileyen API / davranış farkları:**

- Yeni seçenek `colorMode: 'color' | 'monochrome'` (varsayılan `'color'`). `cpdf` iletişim kutusunda, `-cpdf`’nin **son** isteminde (`Color` / `Monochrome`) ve `AcApPdfExportOptions` üzerinde kullanılabilir. Mevcut `-cpdf` betikleri, metin modu yanıtından sonra bu istemi yanıtlamalıdır (veya varsayılan için boş satır).
- Tarayıcısız sunucu / CI: Playwright ile `cpdf` çalıştırmak yerine `@mlightcad/cad-pdf-exporter` (`exportFileToPdf`, `convertDatabaseToPdf`) kullanın.

```ts
// Tarayıcı (adlar değişmedi)
import {
  AcApPdfConvertor,
  resolveAcApPdfExportOptions
} from '@mlightcad/cad-pdf-plugin'

await new AcApPdfConvertor().convert(
  context,
  resolveAcApPdfExportOptions({ colorMode: 'monochrome' })
)

// Node, tarayıcı yok
import { exportFileToPdf } from '@mlightcad/cad-pdf-exporter'

await exportFileToPdf('drawing.dwg', 'drawing.pdf', {
  colorMode: 'monochrome'
})
```

Paylaşılan hattı doğrudan çağıran ileri düzey kullanım için `@mlightcad/cad-pdf-core` içindeki `acexPdfExportDatabase` / `acexPdfResolveExportOptions`’a bakın. Yazı tipleri, yerleşimler ve metin modu ayrıntıları paket README’lerindedir.
:::
