# Tutorial: Ícone Adaptativo com Cor Dinâmica (Material You) no Android

> **Contexto:** Android 12+ (API 31+) introduziu os *Themed Icons* — o launcher usa a camada
> `monochrome` do ícone adaptativo e a tinge com a paleta de cores dinâmica (wallpaper colors)
> do usuário. Este tutorial descreve o processo completo e o **estado atual do ZenFit**.

---

## 1. Como o sistema funciona

```
Ícone Adaptativo (adaptive-icon)
├── background  → cor/drawable sólida de fundo
├── foreground  → o ícone colorido normal
└── monochrome  → silhueta branca sobre fundo transparente
                  ↑ O sistema tinge ESTE com a paleta do wallpaper
```

O Android 12+ usa a camada `monochrome` nos launchers que suportam Themed Icons (Pixel,
One UI 5+, etc.). O OS extrai as cores do papel de parede e aplica automaticamente — você
**não controla a cor**, apenas fornece a forma (silhueta).

---

## 2. Pré-requisitos

| Ferramenta | Uso |
|---|---|
| Android Studio (Iguana+) | Editor de ícones adaptativo visual |
| Inkscape / Figma | Criar o SVG da silhueta |
| `minSdk` ≥ 26 para adaptive-icon | Já coberto pelo Capacitor |
| `targetSdk` ≥ 31 para monochrome | Verificar em `app/build.gradle` |

---

## 3. Verificar o `targetSdk`

Abra `android/app/build.gradle` e confirme:

```groovy
android {
    compileSdk 34          // ou superior
    defaultConfig {
        targetSdk 34       // deve ser >= 31
    }
}
```

Se estiver abaixo de 31, atualize e rode `./gradlew clean`.

---

## 4. Estrutura de arquivos do ícone adaptativo

```
res/
├── mipmap-anydpi-v26/
│   ├── ic_launcher.xml          ← define as camadas (background + foreground + monochrome)
│   └── ic_launcher_round.xml    ← mesmo conteúdo, para forma circular
├── drawable-v24/
│   ├── ic_launcher_foreground.xml   ← ícone colorido (vector drawable)
│   └── ic_launcher_monochrome.xml   ← SILHUETA para themed icons ← foco deste tutorial
├── values/
│   └── ic_launcher_background.xml   ← cor de fundo (#FFFFFF ou cor da marca)
└── mipmap-hdpi / xhdpi / xxhdpi / xxxhdpi/
    ├── ic_launcher.webp             ← fallback raster para launchers antigos
    └── ic_launcher_round.webp
```

---

## 5. Estado atual do ZenFit

O ficheiro `mipmap-anydpi-v26/ic_launcher.xml` já está correto:

```xml
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@mipmap/ic_launcher_background"/>
  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
  <monochrome android:drawable="@drawable/ic_launcher_monochrome"/>  <!-- ✅ já existe -->
</adaptive-icon>
```

E `drawable-v24/ic_launcher_monochrome.xml` já contém a silhueta dos anéis concêntricos
do ZenFit em branco (#FFFFFF) sobre fundo transparente — **exatamente o formato correto**.

---

## 6. Regras do ícone monocromático

### 6.1 Canvas e safe zone

```
┌──────────────────────┐  108dp × 108dp  (canvas total)
│         9dp          │  ← margem morta (cortada pelo launcher)
│   ┌──────────────┐   │
│ 9 │  safe zone   │ 9 │  90dp × 90dp  (área garantida visível)
│   │   (72×72dp   │   │  centro: 54,54
│   │   centrado)  │   │
│   └──────────────┘   │
│         9dp          │
└──────────────────────┘
```

- O viewport SVG é **108×108**.
- O logo deve caber dentro dos 72dp centrais (18dp → 90dp).
- Use **apenas `fillColor="#FFFFFF"`** — sem gradientes, sem `strokeColor` colorido.
- Fundo **transparente** (sem `<rect>` de fundo).

### 6.2 Exemplo mínimo de silhueta

```xml
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

  <!-- Todo o conteúdo deve estar entre x=18 e x=90, y=18 e y=90 -->
  <path
      android:fillColor="#FFFFFF"
      android:pathData="M54,18 A36,36 0 1,1 54,90 A36,36 0 1,1 54,18Z
                        M54,26 A28,28 0 1,0 54,82 A28,28 0 1,0 54,26Z" />
</vector>
```

---

## 7. Como atualizar o logo monocromático (passo a passo)

### Passo 1 – Exporte o SVG da silhueta do Figma/Inkscape

1. Abra o arquivo do logo no Figma.
2. Selecione apenas as formas (sem cor de fundo).
3. Pinte tudo de **branco (#FFFFFF)**.
4. Exporte como **SVG → "Flatten"** (sem grupos aninhados desnecessários).
5. Certifique-se que o artboard seja quadrado.

### Passo 2 – Converta o SVG para Vector Drawable

**Opção A — Android Studio (recomendado):**
1. `File → New → Vector Asset`
2. Selecione "Local file (SVG, PSD)"
3. Escolha o SVG exportado
4. Ajuste o tamanho para **108dp × 108dp**
5. Salve como `ic_launcher_monochrome` em `drawable-v24/`

**Opção B — linha de comando com `svg2vectordrawable`:**
```bash
npx svg2vectordrawable input.svg -o ic_launcher_monochrome.xml -w 108 -h 108
```

### Passo 3 – Ajustar o posicionamento na safe zone

Se o logo sair menor que 72dp ou ficar fora do centro, use `<group>` para escalar/transladar:

```xml
<group
    android:scaleX="1.8"
    android:scaleY="1.8"
    android:translateX="18"
    android:translateY="18">
  <!-- paths do logo original 40×40 -->
</group>
```

> **Fórmula:** se o SVG original é `N×N`, então `scale = 72/N` e `translate = 18`.

### Passo 4 – Verificar o XML gerado

Checklist:
- [ ] `android:width="108dp"` e `android:height="108dp"`
- [ ] `android:viewportWidth="108"` e `android:viewportHeight="108"`
- [ ] Todos os `fillColor` são `#FFFFFF`
- [ ] Nenhum `strokeColor` colorido (use `#FFFFFF` ou remova)
- [ ] Sem `<aapt:attr>` com gradientes na camada monocromática
- [ ] Nenhum `<rect>` ou `<path>` de fundo

### Passo 5 – Referenciar no adaptive-icon

Confirme que `mipmap-anydpi-v26/ic_launcher.xml` tem a linha `monochrome`:

```xml
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@mipmap/ic_launcher_background"/>
  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
  <monochrome android:drawable="@drawable/ic_launcher_monochrome"/>
</adaptive-icon>
```

Faça o mesmo em `ic_launcher_round.xml`.

---

## 8. Personalizar a cor de fundo do ícone adaptativo

O fundo aparece quando o launcher **não** usa Themed Icons (modo normal).
Edite `res/values/ic_launcher_background.xml`:

```xml
<resources>
    <!-- Cor da marca ZenFit — mude conforme o tema -->
    <color name="ic_launcher_background">#1A1A2E</color>
</resources>
```

Ou use um drawable vetorial em `res/drawable/ic_launcher_background.xml` para gradiente.

---

## 9. Testar o ícone adaptativo

### 9.1 Preview no Android Studio

1. Abra `ic_launcher.xml`
2. Clique na aba **"Preview"** (canto superior direito)
3. Troque entre *Circle*, *Squircle*, *Rounded Square*, *Square*
4. Verifique se o logo está dentro da safe zone em todas as formas

### 9.2 Testar Themed Icon no emulador

1. Abra um emulador com **Android 12+ (API 31+)**
2. Instale o APK: `./gradlew installDebug`
3. No emulador: **Configurações → Papel de parede e estilo → Themed Icons → Ativar**
4. Volte à tela inicial — o ícone deve aparecer tingido com a paleta do wallpaper

### 9.3 Testar com wallpapers diferentes

Mude o papel de parede para cores completamente diferentes (azul, vermelho, verde) e veja
o ícone sendo tingido automaticamente.

---

## 10. Gerar APK e verificar o ícone

```powershell
# Build debug
cd c:\zenfit-app\android
.\gradlew assembleDebug

# Instalar no dispositivo conectado
.\gradlew installDebug

# Ou copiar o APK
# Saída: android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 11. Dicas extras

| Situação | Solução |
|---|---|
| Ícone muito pequeno | Aumentar `scaleX/scaleY` no `<group>` |
| Ícone cortado nas bordas | Reduzir escala ou mover para dentro da safe zone (18–90dp) |
| Themed icon não aparece | Verificar `targetSdk >= 31` e testar em API 31+ |
| Logo com stroke grosso | Converter stroke para fill no Inkscape (*Stroke to Path*) |
| Gradiente no ícone normal | OK no foreground, **proibido** no monochrome |

---

## 12. Resumo do estado ZenFit

| Arquivo | Status |
|---|---|
| `mipmap-anydpi-v26/ic_launcher.xml` | ✅ Referencia `monochrome` corretamente |
| `mipmap-anydpi-v26/ic_launcher_round.xml` | ⚠️ Verificar se também referencia `monochrome` |
| `drawable-v24/ic_launcher_monochrome.xml` | ✅ Silhueta dos anéis concêntricos em branco |
| `drawable-v24/ic_launcher_foreground.xml` | ⚠️ Ainda usa paths do ícone padrão Android — substituir pelo logo ZenFit colorido |
| `values/ic_launcher_background.xml` | ⚠️ Fundo branco (#FFFFFF) — considerar cor da marca |

**Próximo passo principal:** substituir `ic_launcher_foreground.xml` pelo logo colorido real
do ZenFit para que o ícone normal (não-themed) também mostre a identidade visual correta.
