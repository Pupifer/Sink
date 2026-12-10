<script setup lang="ts">
import { Download } from '@lucide/vue'
import QRCodeStyling from 'qr-code-styling'

const props = withDefaults(defineProps<{
  data: string
  image?: string
}>(), {
  image: '',
})
const color = ref('#000000')

// Centre logo: none by default; a preset logo, the destination site's icon,
// or an image uploaded for this download only.
type LogoChoice = 'none' | 'site' | 'custom' | `preset:${string}`
const logoChoice = ref<LogoChoice>('none')
const customLogo = ref('')
const logoPresets = QR_LOGO_PRESETS
const logoInput = useTemplateRef<HTMLInputElement>('logoInput')

function logoFor(choice: LogoChoice): string {
  if (choice === 'site')
    return props.image
  if (choice === 'custom')
    return customLogo.value
  if (choice.startsWith('preset:'))
    return logoPresets.find(preset => `preset:${preset.id}` === choice)?.src ?? ''
  return ''
}

// Without a logo, use medium error correction so the code has as few
// (larger) dots as possible. A logo covers part of the code, so use the
// next level up then (tested to scan with logos at QR_LOGO_SIZE).
function qrOptionsFor(logo: string) {
  return { typeNumber: 0 as const, mode: 'Byte' as const, errorCorrectionLevel: logo ? 'Q' as const : 'M' as const }
}

function pickLogoFile() {
  logoInput.value?.click()
}

function onLogoPicked(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file)
    return
  // A data URL keeps the canvas untainted so the PNG download still works.
  const reader = new FileReader()
  reader.onload = () => {
    customLogo.value = String(reader.result)
  }
  reader.readAsDataURL(file)
}

function onLogoChoice(value: unknown) {
  if (typeof value !== 'string')
    return
  logoChoice.value = value as LogoChoice
  if (value === 'custom' && !customLogo.value)
    pickLogoFile()
}

const initialLogo = logoFor(logoChoice.value)
const options = {
  width: 256,
  height: 256,
  data: props.data,
  type: 'svg' as const,
  margin: 10,
  qrOptions: qrOptionsFor(initialLogo),
  imageOptions: { hideBackgroundDots: true, imageSize: QR_LOGO_SIZE, margin: 2, crossOrigin: 'anonymous' },
  dotsOptions: { type: 'square' as const, color: '#000000' },
  backgroundOptions: { color: '#ffffff' },
  image: initialLogo || undefined,
  cornersSquareOptions: { type: 'square' as const, color: '#000000' },
  cornersDotOptions: { type: 'square' as const, color: '#000000' },
}

const qrCode = new QRCodeStyling(options)

watch([logoChoice, customLogo], ([choice]) => {
  const logo = logoFor(choice)
  qrCode.update({ image: logo || undefined, qrOptions: qrOptionsFor(logo) })
})
const qrCodeEl = useTemplateRef<HTMLElement>('qrCodeEl')

function updateColor(newColor: string) {
  qrCode.update({
    dotsOptions: { type: 'square' as const, color: newColor },
    cornersSquareOptions: { type: 'square' as const, color: newColor },
    cornersDotOptions: { type: 'square' as const, color: newColor },
  })
}

watch(color, (newColor) => {
  updateColor(newColor)
})

function downloadQRCode() {
  const slug = props.data.split('/').pop()
  qrCode.download({
    extension: 'png',
    name: `qr_${slug}`,
  })
}

onMounted(() => {
  if (qrCodeEl.value) {
    qrCode.append(qrCodeEl.value as unknown as HTMLElement)
  }
})
</script>

<template>
  <div class="flex flex-col items-center gap-4">
    <div
      ref="qrCodeEl"
      :data-text="data"
      role="img"
      :aria-label="$t('links.qr.text_alternative', { url: data })"
      class="rounded-lg border border-border bg-white p-1 shadow-sm"
    />
    <div class="flex flex-wrap items-center justify-center gap-2">
      <Label for="qr-logo" class="text-muted-foreground">
        {{ $t('links.qr.logo_label') }}
      </Label>
      <Select :model-value="logoChoice" @update:model-value="onLogoChoice">
        <SelectTrigger id="qr-logo" size="sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">
            {{ $t('links.qr.logo_none') }}
          </SelectItem>
          <SelectItem v-if="image" value="site">
            {{ $t('links.qr.logo_site') }}
          </SelectItem>
          <SelectSeparator />
          <SelectItem
            v-for="preset in logoPresets"
            :key="preset.id"
            :value="`preset:${preset.id}`"
          >
            <img :src="preset.src" alt="" class="size-5 rounded-sm object-contain">
            {{ preset.name }}
          </SelectItem>
          <SelectSeparator />
          <SelectItem value="custom">
            {{ $t('links.qr.logo_upload') }}
          </SelectItem>
        </SelectContent>
      </Select>
      <Button
        v-if="logoChoice === 'custom'"
        variant="outline"
        size="sm"
        @click="pickLogoFile"
      >
        {{ $t('links.qr.logo_choose_file') }}
      </Button>
      <input
        ref="logoInput"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        class="hidden"
        @change="onLogoPicked"
      >
    </div>
    <div class="flex items-center gap-4">
      <div class="relative flex items-center">
        <label
          class="
            relative size-11 cursor-pointer overflow-hidden rounded-full border
            border-input ring-offset-background
            focus-within:ring-3 focus-within:ring-ring/50
            lg:size-9
          "
          :style="{ backgroundColor: color }"
          :title="$t('links.change_qr_color')"
        >
          <input
            v-model="color"
            type="color"
            class="absolute inset-0 size-full cursor-pointer opacity-0"
            :aria-label="$t('links.change_qr_color')"
            :title="$t('links.change_qr_color')"
          >
        </label>
      </div>
      <Button
        variant="outline"
        size="sm"
        class="
          min-h-11
          lg:min-h-8
        "
        @click="downloadQRCode"
      >
        <Download aria-hidden="true" class="mr-2 size-4" />
        {{ $t('links.download_qr_code') }}
      </Button>
    </div>
  </div>
</template>
