<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  reactive,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import { ArrayStore, DataSource } from 'devextreme/common/data'
import type { CustomItemCreatingEvent } from 'devextreme/ui/select_box'
import { DxButton } from 'devextreme-vue/button'
import { DxDateBox } from 'devextreme-vue/date-box'
import { DxLoadIndicator } from 'devextreme-vue/load-indicator'
import { DxSelectBox } from 'devextreme-vue/select-box'
import { DxTextArea } from 'devextreme-vue/text-area'
import { DxTextBox } from 'devextreme-vue/text-box'
import { DxValidationGroup } from 'devextreme-vue/validation-group'
import { DxPatternRule, DxRequiredRule, DxValidator } from 'devextreme-vue/validator'
import { getErrorMessage } from '@/api/errors'
import { showToast } from '@/utils/notify'
import { calcular, type Calculo } from '../calculo'
import CampoNumero from '../components/CampoNumero.vue'
import ModificacionesAnalisis from '../components/ModificacionesAnalisis.vue'
import SacarosaManualDialog from '../components/SacarosaManualDialog.vue'
import {
  getConfiguracion,
  getParcela,
  getParcelas,
  insertAnalisis,
  type ConfiguracionAnalisis,
  type LecturasAnalisis,
  type ParcelaAnalisis,
  type ResultadoAnalisis,
} from '../services/analisis'

const LECTURAS = [
  { key: 'brix', label: 'Brix' },
  { key: 'temperatura', label: 'Temperatura' },
  { key: 'pol', label: 'Pol' },
  { key: 'mililitrosGastados', label: 'Mil. gastados % red.' },
] as const

const RESULTADOS: { key: keyof ResultadoAnalisis; label: string; decimales: number }[] = [
  { key: 'brix', label: 'Brix', decimales: 2 },
  { key: 'reductores', label: 'Reductores', decimales: 3 },
  { key: 'sacarosa', label: 'Sacarosa', decimales: 3 },
  { key: 'fibra', label: 'Fibra', decimales: 2 },
  { key: 'pureza', label: 'Pureza', decimales: 2 },
  { key: 'humedad', label: 'Humedad', decimales: 2 },
]

const BARRENADOR = ['1', '2', '3', '4', '5']

function camposVacios() {
  return {
    numeroMuestra: null as number | null,
    idParcela: null as number | null,
    desarrolloMetros: null as number | null,
    pesoCampo: null as number | null,
    barrenador: null as string | null,
    floracion: null as number | null,
    observaciones: '',
    brix: null as number | null,
    temperatura: null as number | null,
    pol: null as number | null,
    mililitrosGastados: null as number | null,
    pesoHumedad: null as number | null,
    pesoCharolaHumedad: null as number | null,
    pesoFibra: null as number | null,
    pesoCharolaFibra: null as number | null,
  }
}

function ayer(): string {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() - 1)
  const dosDigitos = (numero: number) => String(numero).padStart(2, '0')
  return `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`
}

const configuracion = shallowRef<ConfiguracionAnalisis | null>(null)
const parcelas = shallowRef<DataSource | null>(null)
const loadError = ref('')

const fecha = ref<string | null>(ayer())
const campos = reactive(camposVacios())
const parcela = shallowRef<ParcelaAnalisis | null>(null)
const calculo = shallowRef<Calculo | null>(null)
const ocupado = ref(false)
const formularioKey = ref(0)

const formulario = useTemplateRef<HTMLElement>('formulario')
const validacion = useTemplateRef<InstanceType<typeof DxValidationGroup>>('validacion')
const muestraBox = useTemplateRef<InstanceType<typeof CampoNumero>>('muestraBox')
const guardarButton = useTemplateRef<InstanceType<typeof DxButton>>('guardarButton')
const sacarosaDialog = useTemplateRef<InstanceType<typeof SacarosaManualDialog>>('sacarosaDialog')

const bloqueada = computed(() => parcela.value?.bloqueada ?? false)

/** Peso sin charola; `null` mientras falte un dato o no sea mayor que la charola. */
function pesoNeto(peso: number | null, charola: number | null): number | null {
  if (!peso || !charola || peso <= charola) return null
  return Number((peso - charola).toFixed(6))
}

function validarCharolaHumedad(): string | null {
  return campos.pesoHumedad !== null && lecturas.value.pesoSecoMuestra === null
    ? 'Debe ser mayor que 0 y menor que el peso de humedad'
    : null
}

function validarCharolaFibra(): string | null {
  return campos.pesoFibra !== null && lecturas.value.pesoFibraSeca === null
    ? 'Debe ser mayor que 0 y menor que el peso de fibra'
    : null
}

const lecturas = computed<LecturasAnalisis>(() => ({
  brix: campos.brix,
  temperatura: campos.temperatura,
  pol: campos.pol,
  mililitrosGastados: campos.mililitrosGastados,
  pesoFibraSeca: pesoNeto(campos.pesoFibra, campos.pesoCharolaFibra),
  pesoSecoMuestra: pesoNeto(campos.pesoHumedad, campos.pesoCharolaHumedad),
  pesoAgua: configuracion.value?.pesoAgua ?? null,
  pesoMuestra: configuracion.value?.pesoMuestra ?? null,
}))

const pesos = computed(() => [
  { label: 'Peso agua (grs)', valor: lecturas.value.pesoAgua },
  { label: 'Peso muestra (grs)', valor: lecturas.value.pesoMuestra },
  { label: 'Peso fibra seca (grs)', valor: lecturas.value.pesoFibraSeca },
  { label: 'Peso seco muestra', valor: lecturas.value.pesoSecoMuestra },
])

const datosParcela = computed(() => {
  const datos = parcela.value
  return [
    { label: 'Productor', valor: datos && conClave(datos.idEntidad, 8, datos.productor) },
    { label: 'Lote', valor: datos && conClave(datos.idPotrero, 4, datos.lote) },
    { label: 'Variedad', valor: datos && conClave(datos.idVariedad, 4, datos.variedad) },
    { label: 'Zona', valor: datos && conClave(datos.idZona, 2, datos.zona) },
    { label: 'Factor fibra', valor: datos && String(datos.factorFibra) },
  ]
})

function conClave(clave: number | null, digitos: number, nombre: string | null): string {
  return `[${String(clave ?? 0).padStart(digitos, '0')}] ${nombre ?? ''}`
}

function formatear(valor: number | boolean | null | undefined, decimales: number): string {
  if (typeof valor !== 'number') return '—'
  return valor.toLocaleString('es-MX', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  })
}

// Los resultados dejan de valer en cuanto cambia una lectura.
watch(lecturas, () => {
  calculo.value = null
})

watch(
  () => campos.idParcela,
  () => {
    parcela.value = null
    void cargarParcela()
  },
)

async function cargarParcela(): Promise<void> {
  const { idParcela } = campos
  if (idParcela === null) return

  try {
    const datos = await getParcela(idParcela)
    if (campos.idParcela !== idParcela) return // ya se eligió otra

    const esNueva = parcela.value === null
    parcela.value = datos
    if (esNueva && !datos.productor) {
      showToast('Falta el nombre del productor, favor de notificar a Crédito.', 'warning')
    }
  } catch (error) {
    if (campos.idParcela === idParcela) showToast(getErrorMessage(error), 'error')
  }
}

async function load(): Promise<void> {
  loadError.value = ''
  try {
    const [datos, numeros] = await Promise.all([getConfiguracion(), getParcelas()])
    configuracion.value = datos
    // Paginado: puede haber miles de parcelas.
    parcelas.value = new DataSource({
      store: new ArrayStore({ data: numeros }),
      paginate: true,
      pageSize: 50,
    })
    await nextTick()
    muestraBox.value?.focus()
  } catch (error) {
    loadError.value = getErrorMessage(error)
  }
}

function pedirSacarosa(): Promise<number | null> {
  return sacarosaDialog.value?.open() ?? Promise.resolve(null)
}

function calcularLecturas(datos: LecturasAnalisis): Promise<Calculo | null> {
  return calcular(datos, pedirSacarosa)
}

async function onCalcular(): Promise<void> {
  if (ocupado.value || !validacion.value?.instance?.validate().isValid) return

  ocupado.value = true
  try {
    calculo.value = await calcularLecturas(lecturas.value)
  } catch (error) {
    showToast(getErrorMessage(error), 'error')
  } finally {
    ocupado.value = false
  }

  if (calculo.value) {
    await nextTick()
    guardarButton.value?.instance?.focus()
  }
}

async function onGuardar(): Promise<void> {
  if (ocupado.value || !calculo.value || !validacion.value?.instance?.validate().isValid) return

  ocupado.value = true
  try {
    const { consecutivo } = await insertAnalisis({
      ...lecturas.value,
      sacarosaManual: calculo.value.sacarosaManual,
      idParcela: campos.idParcela,
      numeroMuestra: campos.numeroMuestra,
      fecha: fecha.value,
      desarrolloMetros: campos.desarrolloMetros,
      pesoCampo: String(campos.pesoCampo),
      barrenador: campos.barrenador,
      floracion: campos.floracion,
      observaciones: campos.observaciones,
    })
    showToast(`Análisis guardado con el consecutivo ${consecutivo}`)
  } catch (error) {
    showToast(getErrorMessage(error), 'error')
    return
  } finally {
    ocupado.value = false
  }

  await limpiar()
}

// La fecha se conserva para seguir capturando muestras del mismo día.
async function limpiar(): Promise<void> {
  Object.assign(campos, camposVacios())
  calculo.value = null
  parcelas.value?.searchValue('')
  parcelas.value?.pageIndex(0)
  // Vuelve a crear el formulario para quitar las marcas de error.
  formularioKey.value++
  await nextTick()
  muestraBox.value?.focus()
}

function onBarrenadorNuevo(e: CustomItemCreatingEvent): void {
  e.customItem = e.text?.trim() || null
}

/** Enter pasa al siguiente campo, como en el sistema anterior; en el último, al botón Calcular. */
function onEnter(e: KeyboardEvent): void {
  if (!(e.target instanceof HTMLElement) || !e.target.matches('.dx-texteditor-input')) return

  e.preventDefault()
  const editores = [
    ...(formulario.value?.querySelectorAll<HTMLInputElement>('.dx-texteditor-input') ?? []),
  ].filter((editor) => !editor.disabled && !editor.readOnly)
  const siguiente = editores[editores.indexOf(e.target as HTMLInputElement) + 1]
  const calcularButton = formulario.value?.querySelector<HTMLElement>('.captura__calcular')
  ;(siguiente ?? calcularButton)?.focus()
}

onMounted(load)
</script>

<template>
  <div v-if="loadError" class="tarjeta captura__estado" role="alert">
    <p>{{ loadError }}</p>
    <DxButton text="Reintentar" icon="refresh" styling-mode="outlined" @click="load" />
  </div>

  <div v-else-if="!configuracion" class="tarjeta captura__estado">
    <DxLoadIndicator />
  </div>

  <div v-else class="captura">
    <div ref="formulario" class="captura__principal" @keydown.enter="onEnter">
      <DxValidationGroup :key="formularioKey" ref="validacion">
        <section class="tarjeta">
          <header class="captura__encabezado">
            <h2>{{ configuracion.razonSocial }}</h2>
            <span>Zafra {{ configuracion.idZafra }}</span>
          </header>

          <div class="campos">
            <DxDateBox
              v-model:value="fecha"
              type="date"
              display-format="dd/MM/yyyy"
              date-serialization-format="yyyy-MM-dd"
              :use-mask-behavior="true"
              label="Fecha del análisis"
              label-mode="outside"
              :disabled="ocupado"
            >
              <DxValidator>
                <DxRequiredRule message="Campo obligatorio" />
              </DxValidator>
            </DxDateBox>
            <CampoNumero
              ref="muestraBox"
              v-model="campos.numeroMuestra"
              label="Número de muestra"
              format="#0"
              :max="99999"
              :disabled="ocupado"
            />
            <DxSelectBox
              v-model:value="campos.idParcela"
              :data-source="parcelas"
              :search-enabled="true"
              search-mode="startswith"
              label="Número de parcela"
              label-mode="outside"
              placeholder="Selecciona una parcela"
              :disabled="ocupado"
            >
              <DxValidator>
                <DxRequiredRule message="Campo obligatorio" />
              </DxValidator>
            </DxSelectBox>
            <DxTextBox
              :value="parcela ? String(parcela.consecutivo) : ''"
              label="Consecutivo"
              label-mode="outside"
              :disabled="true"
            />
          </div>
          <p v-if="bloqueada" class="captura__aviso" role="alert">
            La parcela {{ campos.idParcela }} ya se encuentra en Programa y/o Entregando Caña: no se
            pueden capturar más análisis ni modificar los que tiene.
          </p>
        </section>

        <section class="tarjeta">
          <h3>Información del terreno</h3>
          <div class="campos">
            <CampoNumero
              v-model="campos.desarrolloMetros"
              label="Desarrollo en metros"
              :disabled="ocupado"
            />
            <CampoNumero
              v-model="campos.pesoCampo"
              label="Peso de la muestra"
              :disabled="ocupado"
            />
            <DxSelectBox
              v-model:value="campos.barrenador"
              :items="BARRENADOR"
              :accept-custom-value="true"
              label="Tallo con barrenador"
              label-mode="outside"
              placeholder="Selecciona un valor"
              :disabled="ocupado"
              @custom-item-creating="onBarrenadorNuevo"
            >
              <DxValidator>
                <DxRequiredRule message="Campo obligatorio" />
                <DxPatternRule pattern="^\d+(\.\d+)?$" message="Debe ser un número" />
              </DxValidator>
            </DxSelectBox>
            <CampoNumero
              v-model="campos.floracion"
              label="% Floración"
              :max="100"
              :disabled="ocupado"
            />
            <DxTextArea
              v-model:value="campos.observaciones"
              class="campos__completo"
              label="Observaciones"
              label-mode="outside"
              :max-length="50"
              :height="64"
              :disabled="ocupado"
            />
          </div>
        </section>

        <section class="tarjeta">
          <h3>Lecturas para el análisis</h3>
          <div class="campos">
            <CampoNumero
              v-for="lectura in LECTURAS"
              :key="lectura.key"
              v-model="campos[lectura.key]"
              :label="lectura.label"
              :disabled="ocupado"
            />
            <CampoNumero v-model="campos.pesoHumedad" label="Peso / humedad" :disabled="ocupado" />
            <CampoNumero
              v-model="campos.pesoCharolaHumedad"
              label="Peso charola humedad"
              :validar="validarCharolaHumedad"
              :disabled="ocupado"
            />
            <CampoNumero v-model="campos.pesoFibra" label="Peso fibra" :disabled="ocupado" />
            <CampoNumero
              v-model="campos.pesoCharolaFibra"
              label="Peso charola fibra"
              :validar="validarCharolaFibra"
              :disabled="ocupado"
            />
          </div>

          <dl class="pesos">
            <div v-for="peso in pesos" :key="peso.label">
              <dt>{{ peso.label }}</dt>
              <dd>{{ peso.valor ?? '—' }}</dd>
            </div>
          </dl>

          <div class="captura__acciones">
            <DxButton text="Cancelar" styling-mode="text" :disabled="ocupado" @click="limpiar" />
            <DxButton
              class="captura__calcular"
              text="Calcular"
              type="default"
              styling-mode="outlined"
              :disabled="ocupado"
              @click="onCalcular"
            />
            <DxButton
              ref="guardarButton"
              text="Guardar"
              type="default"
              styling-mode="contained"
              :disabled="ocupado || !calculo || bloqueada"
              @click="onGuardar"
            />
          </div>
        </section>
      </DxValidationGroup>
    </div>

    <aside class="captura__lateral">
      <section class="tarjeta">
        <h3>Datos de la parcela</h3>
        <dl class="parcela">
          <div v-for="dato in datosParcela" :key="dato.label">
            <dt>{{ dato.label }}</dt>
            <dd>{{ dato.valor ?? '—' }}</dd>
          </div>
        </dl>
      </section>

      <section class="tarjeta" aria-live="polite">
        <h3>Resultados analíticos</h3>
        <dl class="resultados">
          <div v-for="{ key, label, decimales } in RESULTADOS" :key="key">
            <dt>{{ label }}</dt>
            <dd>{{ formatear(calculo?.resultado[key], decimales) }}</dd>
          </div>
          <div class="resultados__principal">
            <dt>Índice de madurez</dt>
            <dd>{{ formatear(calculo?.resultado.indiceMadurez, 2) }}</dd>
          </div>
          <div class="resultados__principal">
            <dt>Composición</dt>
            <dd>{{ formatear(calculo?.resultado.composicion, 2) }}</dd>
          </div>
        </dl>
      </section>
    </aside>

    <section class="tarjeta captura__modificaciones">
      <h3>Modificaciones</h3>
      <ModificacionesAnalisis
        :id-parcela="campos.idParcela"
        :bloqueada="bloqueada"
        :calcular="calcularLecturas"
        @changed="cargarParcela"
      />
    </section>

    <SacarosaManualDialog ref="sacarosaDialog" />
  </div>
</template>

<style scoped>
.tarjeta {
  padding: 1rem 1.25rem 1.25rem;
  border-radius: var(--procos-radius-lg);
  background: #fff;
}

.tarjeta h2,
.tarjeta h3 {
  margin: 0;
  color: var(--procos-cana-800);
}

.tarjeta h2 {
  font-size: 1.125rem;
}

.tarjeta h3 {
  margin-bottom: 0.75rem;
  font-size: 0.9375rem;
}

.captura {
  display: grid;
  gap: 0.75rem;
}

.captura__principal > *,
.captura__lateral {
  display: grid;
  align-content: start;
  gap: 0.75rem;
}

.captura__principal,
.captura__lateral,
.captura__modificaciones {
  min-width: 0;
}

.captura__encabezado {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  margin-bottom: 0.75rem;
  color: var(--procos-slate-600);
}

.captura__aviso {
  margin: 0.75rem 0 0;
  padding: 0.75rem 1rem;
  border-radius: var(--procos-radius-md);
  background: var(--procos-amber-100);
  color: var(--procos-amber-900);
}

.captura__acciones {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1rem;
}

.captura__estado {
  display: grid;
  place-items: center;
  align-content: center;
  gap: 0.75rem;
  min-height: 16rem;
  color: var(--procos-slate-600);
}

.campos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
  gap: 0.75rem 1rem;
}

.campos__completo {
  grid-column: 1 / -1;
}

dl,
dd {
  margin: 0;
}

dt {
  color: var(--procos-slate-600);
  font-size: 0.75rem;
}

dd {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.pesos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 0.75rem;
  margin-top: 1rem;
}

.pesos > div {
  padding: 0.5rem 0.75rem;
  border-radius: var(--procos-radius-md);
  background: var(--procos-cana-100);
}

.parcela {
  display: grid;
  gap: 0.625rem;
}

.parcela dd {
  overflow-wrap: anywhere;
}

.resultados {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.resultados > div {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--procos-slate-200);
  border-radius: var(--procos-radius-md);
}

.resultados > .resultados__principal {
  grid-column: 1 / -1;
  border-color: transparent;
  background: var(--procos-cana-100);
}

.resultados__principal dd {
  color: var(--procos-cana-800);
  font-size: 1.25rem;
}

@media (min-width: 1024px) {
  .captura {
    grid-template-columns: minmax(0, 1fr) 19rem;
  }

  .captura__modificaciones {
    grid-column: 1 / -1;
  }
}
</style>
