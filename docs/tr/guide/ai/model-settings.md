---
title: Yapay Zekâ Modeli Ayarları
---

# Yapay Zekâ Modeli Ayarları

MLightCAD'in yapay zekâ özellikleri tek bir model yapılandırmasını paylaşır: CAD Ajanı bunu isteklerinizi anlamak, çizim oluşturmak ve denetlemek için kullanır; PDF metin tanıma (`pdftext`) ise yerel glif sözlüğü metni tanıyamadığında metni tanımak için yine bunu kullanır. Bu özellikleri kullanmadan önce en az bir model sağlayıcısı eklemeli ve geçerli bir API anahtarı girmelisiniz.

Yapılandırma geçerli tarayıcının yerel depolamasında saklanır; teknik resme yazılmaz ve MLightCAD sunucularına gönderilmez. API anahtarları şifrelenerek saklanır; tarayıcı değiştirdikten veya tarayıcı verilerini temizledikten sonra yeniden yapılandırmanız gerekir.

## Model ayarlarını açma

- Şeritteki **AI** sekmesinin **Yapay Zekâ Modeli** grubunda **Model Ayarları**'na tıklayın.
- Komut satırına `llmsettings` yazın.
- [CAD Ajanı](./agent) panelinin sağ üst köşesindeki dişli düğmesine tıklayın.

## Kullanılan model

İletişim kutusunun üst kısmındaki **Kullanılan model** açılır listesi yapılandırılmış tüm modelleri listeler:

- **CAD Ajanı** sohbeti bu modeli kullanır.
- **PDF metin tanıma (OCR)** geçerli model görüntü girişini destekliyorsa onu kullanır; desteklemiyorsa yapılandırdığınız ilk görüntü destekli modeli kullanır. Görüntü destekli model yoksa OCR kullanılamaz ve iletişim kutusu bir uyarı gösterir.

Model değiştirmek hemen kaydedilir; **Kaydet**'e tekrar tıklamanız gerekmez.

## Sağlayıcılar

Soldaki **Sağlayıcılar** alanında iki sekme vardır. Sağlayıcı eklemeden önce API adresini, protokolünü ve model kimliğini doğrulayın; bu bilgileri sağlayıcı sağlar.

### Üçüncü taraf model sağlayıcıları

Yaygın model sağlayıcıları yerleşiktir; API anahtarını girerek kullanabilirsiniz:

| Sağlayıcı            | Açıklama                                                     |
| -------------------- | ------------------------------------------------------------ |
| DeepSeek             | DeepSeek resmi uç noktası                                    |
| DeepSeek VL (görsel) | OpenAI uyumlu görsel uç nokta, varsayılan olarak SiliconFlow |
| OpenAI               | OpenAI resmi uç noktası                                      |
| Anthropic            | Anthropic resmi uç noktası                                   |

İşlem adımları:

1. **Sağlayıcı** bölümünde bir sağlayıcı seçin.
2. **API Anahtarı** alanına anahtarı girin. Anahtar yalnızca yerel tarayıcıda saklanır.
3. **Özel ayarlar** bölümünde **Taban URL** değerini değiştirebilirsiniz; boş bırakırsanız sağlayıcının varsayılan adresi kullanılır.
4. Sağdaki **Model kataloğu** bölümünde modelleri kontrol edin veya **Kullanılabilir modelleri getir**'e tıklayarak uç noktadan model listesini okuyun.
5. **Kaydet**'e tıklayın.

DeepSeek VL'i kendi sunucunuzda barındırıyorsanız **Taban URL** değerini yerel hizmet adresinize ayarlayın, örneğin `http://127.0.0.1:8000/v1`.

### Özel model API

Aktarma sunucularına, kendi barındırdığınız hizmetlere veya OpenAI / Anthropic protokolüyle uyumlu diğer uç noktalara bağlanmak için kullanılır:

1. **Özel model API** sekmesine geçin.
2. **Özel sağlayıcı** bölümünde mevcut bir özel sağlayıcı seçin veya **+ Yeni özel API**'ye tıklayın.
3. Sağlayıcı bilgilerini girin:
   - **Sağlayıcı kimliği**: Küçük harfle başlayan bir tanımlayıcı; yalnızca küçük harf, rakam ve kısa çizgi içerebilir. Sağlayıcıyı isteklerde benzersiz biçimde tanımlamak için kullanılır ve oluşturulduktan sonra değiştirilemez.
   - **Görünen ad**: İletişim kutusunda gösterilen ad.
   - **Taban URL**: Uç nokta adresi. Çoğu ağ geçidi için `/v1` gerekir, örneğin `https://ai-api.example.com/v1`; yalnızca ana bilgisayar adı girildiğinde otomatik olarak tamamlanır.
   - **API protokolü**: Uç noktanın gerçekte desteklediği protokolü seçin; aşağıdaki tabloya bakın.
   - **API Anahtarı**: Bu uç noktaya erişmek için gereken anahtar.
4. Sağdaki **Model kataloğu** bölümüne model ekleyin, ardından **Sağlayıcı oluştur** veya **Kaydet**'e tıklayın.

| API protokolü           | Kullanım durumu                                     |
| ----------------------- | --------------------------------------------------- |
| OpenAI Chat Completions | Çoğu OpenAI uyumlu hizmet, varsayılan seçenek       |
| OpenAI Responses        | Responses API sunan OpenAI veya uyumlu ağ geçitleri |
| Anthropic Messages      | Anthropic ve uyumlu uç noktalar                     |

Kaydedilmiş özel sağlayıcılar sol alt köşedeki **Sağlayıcıyı sil** ile silinebilir. Silme işlemi API anahtarını ve model kataloğunu da kaldırır; sağlayıcının yeniden oluşturulması gerekir.

## Model kataloğu

Sağdaki **Model kataloğu**, geçerli sağlayıcının hangi modelleri kullanabileceğini belirler:

- **Görsel** onay kutusu ilgili modelin görüntü girişini desteklediğini gösterir. Görüntüden çizim yapmak, yüksek akıl yürütme modunu kullanmak veya PDF metin tanımayı kullanmak için en az bir görüntü destekli model gerekir.
- **Model ekle**'ye tıklayarak **Model kimliği** alanına elle değer girebilir ve görüntü desteği olup olmadığını ayarlayabilirsiniz.
- Modelin sağındaki silme düğmesine tıklayarak modeli kaldırabilirsiniz. Kaydedebilmek için her sağlayıcıda en az bir model kalmalıdır.
- **Kullanılabilir modelleri getir**'e tıklamak uç noktadan model listesini okur; arayabilir, tümünü seçebilir ve ardından **Uygula**'ya tıklayarak benimseyebilirsiniz. Okuma başarısız olursa modelleri elle ekleyebilirsiniz.
- Yerleşik sağlayıcıların model kataloğu değiştirildikten sonra **Varsayılanları geri yükle**'ye tıklayarak yerleşik listeyi geri getirebilirsiniz.

Model kimliği, sağlayıcının belgelerindeki adla tamamen aynı olmalıdır; aksi halde istek başarısız olur.

## Kaydetme ve etkinleşme

- Sağlayıcı, API anahtarı ve model kataloğu değişiklikleri **Kaydet**'e (yeni özel sağlayıcı için **Sağlayıcı oluştur**) tıkladıktan sonra etkinleşir.
- Kaydedilmemiş değişiklikler varken **Kapat**'a tıklarsanız önce bu değişikliklerin atılıp atılmayacağı sorulur.
- Kaydettikten sonra CAD Ajanı ve PDF metin tanıma yeni yapılandırmayı bir sonraki istekte kullanır.

## Sık sorulan sorular

| Belirti                                                                           | Neden ve çözüm                                                                                                                                     |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mesaj gönderilemiyor, önce API anahtarı yapılandırma uyarısı veriliyor            | Geçerli sağlayıcı için henüz API anahtarı girilmemiştir; girdikten sonra **Kaydet**'e tıklayın.                                                    |
| Kullanılabilir modeller getirilemedi: bağlantı kurulamıyor                        | Ağ sorunu vardır veya uç nokta tarayıcıdan çapraz kaynak erişimine (CORS) izin vermiyordur. Adresi kontrol edin veya model kimliğini elle ekleyin. |
| Kullanılabilir modeller getirilemedi: HTTP 401 / 403                              | API anahtarı veya adres yanlıştır; kontrol edip yeniden deneyin.                                                                                   |
| Görüntü destekli model yok uyarısı                                                | Görüntü destekli bir model ekleyip etkinleştirin (**Görsel** seçeneğini işaretleyin); aksi halde OCR ve yüksek akıl yürütme modu kullanılamaz.     |
| Sağlayıcı kimliğinin zaten kullanımda olduğu veya biçiminin yanlış olduğu uyarısı | Küçük harfle başlayan, yalnızca küçük harf, rakam ve kısa çizgi içeren bir kimlik seçin.                                                           |
| Kaydettikten sonra yüksek akıl yürütme yine kullanılamıyor                        | Kullanılan model görüntü girişini desteklemiyordur; görüntü destekli bir modele geçin.                                                             |

::: tip
Model istekleri tarayıcıdan doğrudan yapılandırdığınız uç noktaya gönderilir, MLightCAD sunucusundan geçmez. Aktarma sunucusu veya kendi barındırdığınız bir hizmet kullanırken uç noktanın tarayıcıdan çapraz kaynak erişimine izin verdiğini doğrulayın ve teknik resim verilerini bu sağlayıcıya göndermenin risklerini kendiniz değerlendirin.
:::
