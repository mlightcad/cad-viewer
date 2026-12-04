---
title: 'cad-simple-viewer ve cad-editor Yükseltme'
---

# cad-simple-viewer ve cad-editor Yükseltme

Bu kılavuz, `@mlightcad/cad-simple-viewer` ve `@mlightcad/cad-editor` paketlerinin güvenli şekilde nasıl yükseltileceğini açıklar — neden tek başlarına yükseltilemeyeceklerini, hangi ilgili paketlerin birlikte hareket etmesi gerektiğini ve belirli bir sürüm için doğru uyumlu sürüm kümesini belirlemenin iki güvenilir yolunu.

::: info `PICKBOX` AutoCAD yükseklik anlamıyla hizalanır
Bu değişikliği içeren sürümden itibaren (eşleşen `@mlightcad/data-model` gerekir) `PICKBOX`, AutoCAD ile aynı anlamda nesne seçim hedefinin **tam yüksekliğidir** (piksel); yarı boyut değildir. Varsayılan **10**’dan AutoCAD’in **3**’üne değişir (aralık **0–50**). Seçenekler iletişim kutusu önizlemesi, artı imleç seçim kutusu ve seçim isabet yarıçapı (`selectionBoxSize` = `PICKBOX / 2`) bu değeri izler. Eski yarı boyut yorumuyla büyük bir `PICKBOX` kaydettiyseniz yükseltmeden sonra yeniden ayarlayın.
:::

::: info Kaydırma/yörüngenin varsayılanı tam ayrıntıdır
Bu değişikliği içeren sürümden itibaren **`AcApSettings.navigationQuality`** varsayılanı **`quality`**’dir (önceden `performance`); böylece orta düğmeyle kaydırırken tüm ayrıntılar korunur. Performans / Dengeli, hareket sırasında sırasıyla 6 / 3 pikselden küçük nesneleri gizlemeye devam eder. Seçenekler → Görüntü ile durum çubuğu Orbit menüsü aynı üç kademeli denetimi paylaşır.

Eski her zaman sadeleştirme varsayılanına bağlı ana bilgisayarlar:

- `AcApSettingManager.instance` öğesine ilk erişimden önce `configure({ defaults: { navigationQuality: 'performance' } })` çağırın.
- Önizleme derlemesindeki `isNavigationLodEnabled` kullanımını kaldırın; kayıtlı değerler yüklemede temizlenir.
:::

## 1.9.0: Gezinme ve UCS tercihleri

Bu sürüm `AcApSettings.navigationQuality` tercihini ve `AcApSettingManager.configure({ defaults })` ile ana bilgisayar varsayılanlarını ekler. Mevcut ana bilgisayarlar için geçiş gerekmez: yerleşik varsayılanlar otomatik uygulanır, kullanıcı tercihleri ana bilgisayar varsayılanlarına öncelik verir ve `AcTrView2d` içindeki yeni serbest yörünge yöntemleri eklemelidir. Ana bilgisayar varsayılanlarını `AcApSettingManager.instance` öğesine ilk erişimden önce yapılandırın. Sonraki varsayılan değişikliği için yukarıdaki **Kaydırma/yörüngenin varsayılanı tam ayrıntıdır** notuna da bakın.

Bu sürüm ayrıca `AcApSettings.mouseBindings` ayarını ekler. Yerleşik hareketler önceki denetimleri korur. Tam bir `AcApSettings` nesnesi oluşturan kod `mouseBindings` eklemelidir; örneğin `mouseBindings: acapDefaultMouseBindings()`. `Partial<AcApSettings>` kullanan kodun değişmesi gerekmez. Ana bilgisayarlar kısmi varsayılanları `configure` öğesine vermeden önce `acapResolveMouseBindings` ile doğrulayabilir. Kaydedilmiş fare tercihleri ana bilgisayar varsayılanlarından önceliklidir; iletişim kutusunda yerleşik varsayılanlar geri yüklenip kaydedildiğinde bunlar kullanıcı tercihi olur.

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

## Genel Bakış

`@mlightcad/cad-simple-viewer` ve `@mlightcad/cad-editor` **bağımsız paketler değildir**. Ortak bir kod tabanını ve sürüm döngüsünü paylaşan sıkı entegre bir ekosistemin parçasıdırlar. Her sürüm, eklentiler, işleyiciler, veri modeli paketleri, metin işleme kütüphaneleri ve üçüncü taraf arayüz çerçeveleri genelinde koordineli bir güncelleme kümesini bir arada sunar.

**Yalnızca `cad-simple-viewer` veya `cad-editor` paketini tek başına yükseltmek ince çalışma zamanı hatalarına yol açabilir**, bunlar dahil:

- Eklenti arayüzlerinin, daha yeni (veya daha eski) çekirdek sürümlerde değişen API imzalarını beklemesi
- Çekirdeğin beklediği veri modeli yapısı ile daha eski bir ayrıştırıcı/işleyicinin ürettiği yapı arasındaki uyuşmazlıklar
- libredwg-converter yükseltmesinden sonra WebAssembly veya Worker uyumsuzluğu
- `mtext-renderer` / `mtext-parser` sürümleri kaydığında metin işleme aksaklıkları
- İşleyici katmanında karşılanmayan Three.js kırıcı veya davranışsal değişiklikler

Her zaman **ilgili paketlerin tüm kümesini birlikte** yükseltin. Doğru sürümleri belirlemenin iki güvenilir yolu aşağıda açıklanmıştır.

---

## Ekosisteme Bir Bakış

Yükseltmeden önce hangi paketlerin koordineli sürüme ait olduğunu ve hangilerinin üçüncü taraf olduğunu bilmek faydalıdır. Aşağıdaki kategoriler aynı cad-editor sürümüne senkronize edilir:

### Temel görüntüleyici paketleri

| Paket                          | Rol                                                                               |
| ------------------------------ | --------------------------------------------------------------------------------- |
| `@mlightcad/cad-simple-viewer` | Çerçeveden bağımsız çekirdek (belge yönetimi, komut yığını, işleme yapıştırıcısı) |
| `@mlightcad/cad-editor`        | cad-simple-viewer üzerine kurulu Vue 3 + Element Plus arayüz sarmalayıcısı        |

### Eklentiler — **cad-simple-viewer sürümüyle tam olarak eşleşmelidir**

| Paket                                       | Amaç                                                |
| ------------------------------------------- | --------------------------------------------------- |
| `@mlightcad/cad-html-plugin`                | Tek tıkla kendi kendine yeten HTML dışa aktarma     |
| `@mlightcad/cad-pdf-plugin`                 | Tarayıcıda PDF dışa aktarma ve PDF→CAD içe aktarma  |
| `@mlightcad/cad-svg-plugin`                 | SVG dışa aktarma                                    |
| `@mlightcad/cad-simple-viewer` (`simpleUi`) | Built-in plain-DOM toolbar / dock tabs (`simpleUi`) |
| `@mlightcad/cad-agent-plugin`               | Yapay zeka ajanı destekli etkileşim                 |
| `@mlightcad/cad-onedrive-plugin`            | OneDrive entegrasyonu                               |
| `@mlightcad/cad-google-drive-plugin`        | Google Drive entegrasyonu                           |

> **Genel kural:** yukarıdaki listedeki her eklenti, yükselttiğiniz `cad-simple-viewer` sürümüyle **tam olarak aynı sürüm numarasına** sabitlenmelidir (örneğin `1.7.5`).

### Paylaşılan dışa aktarma çekirdekleri ve başsız dışa aktarıcılar (çekirdekle aynı sürüm)

| Paket                          | Amaç                                                                            |
| ------------------------------ | ------------------------------------------------------------------------------- |
| `@mlightcad/cad-html-core`     | Paylaşılan HTML anlık görüntü / paketleme hattı (görüntüleyici / DOM yok)       |
| `@mlightcad/cad-html-exporter` | Node başsız HTML dışa aktarma                                                   |
| `@mlightcad/cad-pdf-core`      | Paylaşılan PDF seçenek modeli ve database → PDF hattı (görüntüleyici / DOM yok) |
| `@mlightcad/cad-pdf-exporter`  | Node başsız DXF/DWG → PDF (tarayıcı yok)                                        |

### Dahili işleyici katmanı (çekirdekle aynı sürüm, ayrı yayımlanır)

| Paket                       | Amaç                                                     |
| --------------------------- | -------------------------------------------------------- |
| `@mlightcad/three-renderer` | THREE.js tabanlı 2D/3D işleme motoru                     |
| `@mlightcad/pdf-renderer`   | `cad-pdf-core` tarafından kullanılan PDF içerik arka ucu |

Bunlar eklentiler ve cad-simple-viewer tarafından dahili olarak tüketilir. Genellikle bunları doğrudan **kurmanız gerekmez**, ancak sürümleri kurduğunuz eklentilerle uyumlu olmalıdır.

### Düşük seviyeli veri ve metin katmanı — **sürümdeki sürümlerle eşleşmelidir**

| Paket                           | Notlar                                                                              |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| `@mlightcad/data-model`         | Temel varlık/veritabanı tipleri; her sürüm bunu görüntüleyiciyle birlikte yükseltir |
| `@mlightcad/libredwg-converter` | DWG ayrıştırma WebAssembly sarmalayıcısı — DWG desteği buna bağlıdır                |
| `@mlightcad/mtext-parser`       | MTEXT içerik ayrıştırıcısı                                                          |
| `@mlightcad/mtext-renderer`     | MTEXT → THREE geometri işleyicisi                                                   |
| `@mlightcad/mtext-input-box`    | Tuval içi MTEXT düzenleyici bileşeni                                                |

### Yalnızca cad-editor'a özel Vue arayüz bağımlılıkları

Bunlar `pnpm-workspace.yaml` override'larında görünür ancak yalnızca `@mlightcad/cad-editor` (tam Vue 3 arayüzü) kullanılırken gereklidir. Cad-simple-viewer entegrasyonları bunları doğrudan kurmaz.

| Paket                      | Amaç                            |
| -------------------------- | ------------------------------- |
| `@mlightcad/ribbon`        | Şerit arayüz bileşeni           |
| `@mlightcad/ui-components` | Paylaşılan Vue arayüz temelleri |

### Üçüncü taraf eş bağımlılıklar (sürümleri sürümde sabitlendiği gibi tutun)

| Paket                                     |
| ----------------------------------------- |
| `three`                                   |
| `vue` (yalnızca cad-editor için)          |
| `element-plus` (yalnızca cad-editor için) |
| `vue-i18n` (yalnızca cad-editor için)     |
| `lodash-es`                               |

---

## Yöntem 1 — Hedef Sürümdeki `pnpm-workspace.yaml` Dosyasını Okuyun

Her sürüm için kanonik doğruluk kaynağı, ilgili Git etiketindeki monorepo'nun `pnpm-workspace.yaml` dosyasının `overrides` bölümüdür. Sürümün test edildiği her `@mlightcad/*` paketinin ve üçüncü taraf eş bağımlılığın **tam sürümlerini** listeler.

### Adımlar

1. Yükseltmek istediğiniz sürümün etiketini bulun. Etiketler `vX.Y.Z` desenini izler (örneğin `v1.7.5`). Tüm etiketler ana depodadır:

   ```
   https://github.com/mlightcad/cad-viewer/tags
   ```

2. O etiketteki `pnpm-workspace.yaml` dosyasını açın. URL şablonu şöyledir:

   ```
   https://raw.githubusercontent.com/mlightcad/cad-viewer/vX.Y.Z/pnpm-workspace.yaml
   ```

   `vX.Y.Z` yerine gerçek sürüm etiketini koyun, örneğin:

   ```
   https://raw.githubusercontent.com/mlightcad/cad-viewer/v1.7.5/pnpm-workspace.yaml
   ```

3. `overrides:` bloğunu kendi projenizin `pnpm-workspace.yaml` dosyasına kopyalayın. Şuna benzer (kısaltılmış örnek):

   ```yaml
   overrides:
     '@mlightcad/data-model': '^1.15.4'
     '@mlightcad/libredwg-converter': '^3.15.4'
     '@mlightcad/mtext-input-box': '^0.3.3'
     '@mlightcad/mtext-parser': '^1.5.3'
     '@mlightcad/mtext-renderer': '^0.13.3'
     '@mlightcad/ribbon': '^0.1.13'
     '@mlightcad/ui-components': '^0.1.11'
     element-plus: '^2.12.0'
     lodash-es: '4.17.21'
     three: '^0.172.0'
     vue: '^3.4.21'
     vue-i18n: '^11.4.4'
   ```

4. Kullandığınız her `@mlightcad/cad-*-plugin` paketini `cad-simple-viewer` / `cad-editor` ile **aynı sürüme** güncelleyin:

   ```json
   {
     "dependencies": {
       "@mlightcad/cad-simple-viewer": "1.7.5",
       "@mlightcad/cad-editor": "1.7.5",
       "@mlightcad/cad-html-plugin": "1.7.5",
       "@mlightcad/cad-pdf-plugin": "1.7.5",
       "@mlightcad/cad-svg-plugin": "1.7.5",
       "@mlightcad/cad-simple-ui-plugin": "1.7.5",
       "@mlightcad/cad-agent-plugin": "1.7.5",
       "@mlightcad/cad-onedrive-plugin": "1.7.5",
       "@mlightcad/cad-google-drive-plugin": "1.7.5"
     }
   }
   ```

5. `pnpm install` (veya `npm install`) çalıştırın ve uygulamanın eş bağımlılık uyarıları olmadan yüklendiğini doğrulayın.

> Projeniz düz bir `npm` veya `yarn` çalışma alanıysa aynı `overrides` ayarını sırasıyla `pnpm.overrides` / `resolutions` bloğuna kopyalayın — önemli olan dosya biçimi değil, sürüm değerleridir.

---

## Yöntem 2 — `cad-simple-viewer-demo` Yükseltme Commit'lerini Takip Edin

[cad-simple-viewer-demo](https://github.com/mlightcad/cad-simple-viewer-example) deposu, `cad-simple-viewer` için resmi minimal ana uygulamadır. Çekirdek her sürümlendiğinde örnek proje, **tüm ilgili bağımlılıkları birlikte** güncelleyen `feat: upgrade to cad-simple-viewer vX.Y.Z` başlıklı bir commit alır. Bu commit, o sürüm için bakımcıların tam olarak hangi sürümleri kullandığını gösteren pratik ve somut bir başvurudur.

### Adımlar

1. package.json dosyasının commit geçmişini açın:

   ```
   https://github.com/mlightcad/cad-simple-viewer-example/commits/main/package.json
   ```

2. Hedef sürümünüz için mesajı `feat: upgrade to cad-simple-viewer vX.Y.Z` olan commit'i bulun.

3. Farkı görüntülemek için commit'e tıklayın. Fark, şunlar genelinde koordineli bir yükseltmeyi gösterecektir:
   - Tüm eklentiler (`cad-simple-viewer` ile aynı sürüme)
   - `data-model`
   - `libredwg-converter`
   - `mtext-parser`
   - `mtext-renderer`
   - ve değişen tüm üçüncü taraf paketler

4. Farktaki sürümleri kendi `package.json` dosyanıza aktarın.

### Somut Örnek — v1.7.3 → v1.7.4 Yükseltmesi

Aşağıdaki gerçek fark, örnek depodaki [commit `492680a`](https://github.com/mlightcad/cad-simple-viewer-example/commit/492680a6b18d7683c457dbc6e689e035ac636fff) commit'inden alınmıştır. **Her bir `@mlightcad/*` paketinin nasıl kilit adımda hareket ettiğine** dikkat edin:

```diff
 dependencies:
-    "@mlightcad/cad-html-plugin": "1.7.3",
-    "@mlightcad/cad-pdf-plugin": "1.7.3",
-    "@mlightcad/cad-svg-plugin": "1.7.3",
-    "@mlightcad/cad-simple-ui-plugin": "1.7.3",
-    "@mlightcad/cad-simple-viewer": "1.7.3",
-    "@mlightcad/data-model": "1.15.0",
-    "@mlightcad/libredwg-converter": "^3.15.0",
+    "@mlightcad/cad-html-plugin": "1.7.4",
+    "@mlightcad/cad-pdf-plugin": "1.7.4",
+    "@mlightcad/cad-svg-plugin": "1.7.4",
+    "@mlightcad/cad-simple-ui-plugin": "1.7.4",
+    "@mlightcad/cad-simple-viewer": "1.7.4",
+    "@mlightcad/data-model": "1.15.1",
+    "@mlightcad/libredwg-converter": "^3.15.1",
     "@mlightcad/mtext-parser": "^1.5.3",
-    "@mlightcad/mtext-renderer": "^0.13.1"
+    "@mlightcad/mtext-renderer": "^0.13.2"
```

> Bu tam olarak kendi projenizde yapmanız gereken türde koordineli bir güncellemedir. `mtext-parser` sürümünün `^1.5.3` olarak kaldığını (değişiklik gerekmediğini), `mtext-renderer` sürümünün ise `0.13.1`'den `0.13.2`'ye geçtiğini unutmayın. Bu kararlar sürüm başına alınır; tahmin etmek yerine bunları takip etmelisiniz.

---

## Yükseltmeden Sonra — Hızlı Sağlık Kontrolleri

1. **Kurulum** — eski `node_modules` kalıntılarının araya girmemesini sağlamak için temiz bir kurulum çalıştırın:

   ```bash
   rm -rf node_modules pnpm-lock.yaml && pnpm install
   ```

2. **Bir çizim açın** — hem DXF hem de DWG dosyalarının yüklendiğini, kaydırma/yakınlaştırmanın çalıştığını ve konsol hatası görünmediğini doğrulayın.

3. **Dışa aktarma** — dışa aktarma eklentileri kullanıyorsanız örnek bir çizimde HTML, PDF ve SVG dışa aktarmayı test edin.

4. **Eş bağımlılık uyarılarını kontrol edin** — `pnpm`, karşılanmayan `peerDependencies` varsa uyarır. Bunları mutlaka düzeltilmesi gereken sorunlar olarak görün; genellikle bir eklentinin sürümünün çekirdekten uzaklaşmasından kaynaklanırlar.

5. **Uygulamanızı derleyin** — tam bir `vite build` (veya eşdeğeri), görüntüleyici tipleri ile kendi entegrasyon kodunuz arasındaki tip uyuşmazlıklarını yakalamanın en hızlı yoludur.

---

## SSS

**S: `cad-simple-viewer@1.7.5` sürümünü `cad-html-plugin@1.7.3` ile karıştırabilir miyim?**

C: Genellikle hayır. Eklentiler çekirdekle birlikte yayımlanır ve sıklıkla küçük sürümler arasında değişen dahili API'lere bağımlıdır. TypeScript derlense bile çalışma zamanı hatalarıyla karşılaşabilirsiniz (ör. dışa aktarmanın sessizce boş çıktı üretmesi veya eklenti kaydının yanıltıcı bir hatayla başarısız olması).

**S: Yalnızca `cad-simple-viewer` kullanıp hiç eklenti kullanmazsam ne olur?**

C: Yine de `data-model` ve (DWG dosyaları yüklüyorsanız) `libredwg-converter` paketlerini uyumlu sürümlerde kullanmanız gerekir. Hedef etiketinizdeki `pnpm-workspace.yaml` yine geçerlidir.

**S: Anlamsal sürümlendirme beni korur mu?**

C: Semver aralıkları (`^`, `~`) bir sürüm serisi _içinde_ yama düzeyinde yükseltme için sorunsuz çalışır (örneğin `^1.7.0` otomatik olarak `1.7.5` sürümünü alır), ancak **koordineli eklenti/data-model/libredwg-converter sürümleri** yalnızca semver'den keşfedilemez — bunlar sürüm bakımcıları tarafından belirlenir. Belirli bir küçük sürüm yükseltmesi için hangi sürümlerin birlikte gittiğini bilmek için yine de yukarıdaki iki yöntemden birine ihtiyacınız vardır.

**S: pnpm yerine npm/yarn kullanıyorum. Bu yine de geçerli mi?**

C: Evet. Paket yöneticisinden bağımsız olarak sürüm koordinasyonu aynıdır. `pnpm-workspace.yaml` içindeki değerlerle `overrides` (pnpm), `resolutions` (yarn) veya `overrides` (npm) kullanın ya da `cad-simple-viewer-demo` farkındaki sürümleri doğrudan `package.json` dosyanıza sabitleyin.
