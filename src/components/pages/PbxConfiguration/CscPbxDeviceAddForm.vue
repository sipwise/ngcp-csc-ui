<template>
    <div>
        <q-input
            v-model="formData.stationName"
            autofocus
            hide-bottom-space
            :disable="loading"
            :readonly="loading"
            :label="$t('Station name')"
            :error="v$.formData.stationName.$errors.length > 0"
            :error-message="stationNameErrorMessage"
            @update:model-value="v$.formData.stationName.$touch()"
        />
        <q-input
            v-model="formData.identifier"
            hide-bottom-space
            :disable="loading"
            :readonly="loading"
            :label="$t('MAC address')"
            :error="v$.formData.identifier.$errors.length > 0"
            :error-message="identifierErrorMessage"
            @update:model-value="v$.formData.identifier.$touch"
        />
        <csc-pbx-model-select
            v-model="formData.profile"
            :profiles="profiles"
            :profile-map="profileMap"
            :has-reset-button="true"
            @opened="$emit('model-select-opened')"
            @input="selectedProfile"
            @reset="resetProfile"
        />
        <q-input
            v-if="isGdmsModel"
            v-model.trim="formData.serialNumber"
            hide-bottom-space
            :disable="loading"
            :readonly="loading"
            :label="$t('Serial number')"
            :error="v$.formData.serialNumber.$errors.length > 0"
            :error-message="serialNumberErrorMessage"
            @update:model-value="v$.formData.serialNumber.$touch"
        />
        <div
            class="csc-form-actions row justify-center"
        >
            <q-btn
                flat
                color="default"
                icon="clear"
                :disable="loading"
                @click="cancel"
            >
                {{ $t('Cancel') }}
            </q-btn>
            <q-btn
                flat
                color="primary"
                icon="done"
                :disable="v$.formData.$invalid || formData.profile === null || loading"
                @click="submit"
            >
                {{ $t('Create device') }}
            </q-btn>
        </div>
        <csc-object-spinner
            v-if="loading"
            :loading="loading"
        />
    </div>
</template>

<script>
import useValidate from '@vuelidate/core'
import {
    maxLength,
    required
} from '@vuelidate/validators'
import CscObjectSpinner from 'components/CscObjectSpinner'
import CscPbxModelSelect from 'components/pages/PbxConfiguration/CscPbxModelSelect'
import { customMacAddress, noWhitespace } from 'src/helpers/validation'
import { errorMessages } from 'src/validators'

export default {
    name: 'CscPbxDeviceAddForm',
    components: {
        CscObjectSpinner,
        CscPbxModelSelect
    },
    props: {
        loading: {
            type: Boolean,
            default: false
        },
        profiles: {
            type: Array,
            default: undefined
        },
        profileMap: {
            type: Object,
            default: null
        },
        modelImageMap: {
            type: Object,
            default: null
        },
        modelMap: {
            type: Object,
            default: null
        }
    },
    emits: ['submit', 'cancel', 'model-select-opened', 'load-model'],
    validations () {
        return {
            formData: {
                stationName: {
                    required,
                    maxLength: maxLength(64)
                },
                identifier: {
                    required,
                    noWhitespace,
                    customMacAddress
                },
                serialNumber: this.isGdmsModel
                    ? { maxLength: maxLength(64) }
                    : {}
            }
        }
    },
    data () {
        return {
            formData: this.getDefaultFormData(),
            v$: useValidate()
        }
    },
    computed: {
        selectedModelId () {
            return this.profileMap?.[this.formData.profile]?.device_id ?? null
        },
        // the serial number is only used by Grandstream GDMS models
        isGdmsModel () {
            const model = this.modelMap?.[this.selectedModelId]
            return model?.bootstrap_method === 'redirect_grandstream_gdms'
        },
        stationNameErrorMessage () {
            const errorsTab = this.v$.formData.stationName.$errors
            if (errorsTab && errorsTab.length > 0 && errorsTab[0].$validator === 'required') {
                return this.$t('{field} is required', {
                    field: this.$t('Station name')
                })
            } else if (errorsTab && errorsTab.length > 0 && errorsTab[0].$validator === 'maxLength') {
                return this.$t('{field} must have at most {maxLength} letters', {
                    field: this.$t('Station name'),
                    maxLength: this.v$.formData.stationName.maxLength.$params.max
                })
            }
            return ''
        },
        identifierErrorMessage () {
            const errorsTab = this.v$.formData.identifier.$errors
            if (errorsTab && errorsTab.length > 0 && errorsTab[0].$validator === 'required') {
                return this.$t('{field} is required', {
                    field: this.$t('MAC address')
                })
            } else if (errorsTab && errorsTab.length > 0 && errorsTab[0].$validator === 'noWhitespace') {
                return errorMessages.noWhitespace()
            } else if (errorsTab && errorsTab.length > 0 && errorsTab[0].$validator === 'customMacAddress') {
                return errorMessages.customMacAddress()
            }
            return ''
        },
        serialNumberErrorMessage () {
            const errorsTab = this.v$.formData.serialNumber.$errors
            if (errorsTab && errorsTab.length > 0 && errorsTab[0].$validator === 'maxLength') {
                return this.$t('{field} must have at most {maxLength} letters', {
                    field: this.$t('Serial number'),
                    maxLength: this.v$.formData.serialNumber.maxLength.$params.max
                })
            }
            return ''
        }
    },
    watch: {
        selectedModelId (modelId) {
            if (modelId && !this.modelMap?.[modelId]) {
                this.$emit('load-model', modelId)
            }
        }
    },
    methods: {
        getDefaultFormData () {
            return {
                stationName: '',
                identifier: '',
                serialNumber: '',
                profile: null
            }
        },
        cancel () {
            this.$emit('cancel')
        },
        submit () {
            this.$emit('submit', {
                ...this.formData,
                serialNumber: this.isGdmsModel ? this.formData.serialNumber : ''
            })
        },
        reset () {
            this.formData = this.getDefaultFormData()
        },
        selectedProfile (profileId) {
            this.formData.profile = profileId
        },
        resetProfile () {
            this.formData.profile = null
        }
    }
}
</script>

<style lang="sass" rel="stylesheet/sass">
    .form-actions
        margin-top: 16px
        margin-bottom: 8px
</style>
