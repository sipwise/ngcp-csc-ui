<template>
    <csc-page-sticky-tabs
        id="csc-page-pbx-devices-details"
        ref="pageSticky"
        :value="selectedTab"
    >
        <template
            #tabs
        >
            <q-breadcrumbs
                class="q-item absolute absolute-left text-weight-light"
                active-color="primary"
                separator-color="primary"
            >
                <q-breadcrumbs-el
                    key="devices"
                    class="cursor-pointer"
                    to="/user/pbx-configuration/devices"
                    :label="$t('Devices')"
                    icon="fas fa-fax"
                />
                <q-breadcrumbs-el
                    v-if="deviceSelected"
                    key="device"
                    :label="deviceSelected.station_name"
                />
            </q-breadcrumbs>

            <q-tab
                v-for="tab in tabs"
                :key="tab.value"
                class="d-flex justify-content-center"
                :name="tab.value"
                :icon="tab.icon"
                :label="tab.label"
                :default="tab.value === selectedTab"
                @click="selectTab(tab.value)"
            />
        </template>

        <div
            v-if="selectedTab === 'preferences'"
            class="col-12 column"
        >
            <div class="col-12 col-md-6 q-pa-lg">
                <csc-list-spinner
                    v-if="!deviceSelected || !changes"
                />
                <div
                    v-else
                    side
                    top
                >
                    <q-input
                        v-model="changes.station_name"
                        :label="$t('Station name')"
                        :disable="isLoading"
                        @keyup.enter="saveStationName"
                    >
                        <template
                            v-if="hasStationNameChanged"
                            #append
                        >
                            <csc-input-button-save
                                @click.stop="saveStationName"
                            />
                            <csc-input-button-reset
                                @click.stop="resetStationName"
                            />
                        </template>
                    </q-input>
                    <q-input
                        v-model="changes.identifier"
                        :disable="isLoading"
                        :label="$t('MAC address')"
                        :error="!isIdentifierValid"
                        :error-message="identifierErrorMessage"
                        @keyup.enter="saveDeviceIdentity"
                    >
                        <template
                            v-if="hasIdentifierChanged"
                            #append
                        >
                            <csc-input-button-save
                                v-if="isIdentifierValid"
                                @click.stop="saveDeviceIdentity"
                            />
                            <csc-input-button-reset
                                @click.stop="resetIdentifier"
                            />
                        </template>
                    </q-input>
                    <q-input
                        v-if="isGdmsModel"
                        v-model.trim="changes.serial_number"
                        :disable="isLoading"
                        :label="$t('Serial number')"
                        :error="!isSerialNumberValid"
                        :error-message="serialNumberErrorMessage"
                        @keyup.enter="saveDeviceIdentity"
                    >
                        <template
                            v-if="hasSerialNumberChanged"
                            #append
                        >
                            <csc-input-button-save
                                v-if="isSerialNumberValid"
                                @click.stop="saveDeviceIdentity"
                            />
                            <csc-input-button-reset
                                @click.stop="resetSerialNumber"
                            />
                        </template>
                    </q-input>
                    <csc-pbx-model-select
                        v-model="changes.profile_id"
                        :profiles="deviceProfileList"
                        :profile-map="deviceProfileMap"
                        :has-reset-button="false"
                        @opened="$emit('model-select-opened')"
                        @input="selectedProfile"
                    >
                        <template
                            v-if="hasProfileChanged"
                            #append
                        >
                            <csc-input-button-save
                                @click.stop="saveDeviceIdentity"
                            />
                            <csc-input-button-reset
                                @click.stop="resetProfile"
                            />
                        </template>
                    </csc-pbx-model-select>
                    <q-input
                        v-model="changes.admin_name"
                        :label="$t('Admin name')"
                        :disable="isLoadingPreferences"
                        @keyup.enter="saveAdminName"
                    >
                        <template
                            v-if="hasAdminNameChanged"
                            #append
                        >
                            <csc-input-button-save
                                @click.stop="saveAdminName"
                            />
                            <csc-input-button-reset
                                @click.stop="resetAdminName"
                            />
                        </template>
                    </q-input>

                    <q-input
                        v-model="changes.admin_pass"
                        :label="$t('Admin password')"
                        :disable="isLoadingPreferences"
                        @keyup.enter="saveAdminPassword"
                    >
                        <template
                            v-if="hasAdminPasswordChanged"
                            #append
                        >
                            <csc-input-button-save
                                @click.stop="saveAdminPassword"
                            />
                            <csc-input-button-reset
                                @click.stop="resetAdminPassword"
                            />
                        </template>
                    </q-input>

                    <q-list>
                        <q-item class="q-pb-sm q-mt-md">
                            <q-toggle
                                v-model="changes.web_gui_dis"
                                :label="$t('Disable phone web interface')"
                                :disable="isLoadingPreferences"
                                @update:model-value="changeGui"
                            />
                        </q-item>
                        <q-item class="q-pb-sm">
                            <q-toggle
                                v-model="changes.user_conf_priority"
                                :label="$t('User config priority over provisioning')"
                                :disable="isLoadingPreferences"
                                @update:model-value="changeUserConfig"
                            />
                        </q-item>
                        <q-item class="q-pb-sm">
                            <q-toggle
                                v-model="changes.FW_upg_dis"
                                :label="$t('Firmware Upgrade disable')"
                                :disable="isLoadingPreferences"
                                @update:model-value="changeFW"
                            />
                        </q-item>
                    </q-list>
                </div>
            </div>

            <div class="col-12 col-md-6 q-pa-lg">
                <csc-list-spinner
                    v-if="!deviceSelected"
                />
                <csc-pbx-device-config
                    v-else
                    :id="deviceSelected?.id"
                    :device="deviceSelected"
                    :model="deviceModel"
                    :model-image="deviceModelImage"
                    :loading="isSubscribersRequesting"
                    :subscribers="subscriberList"
                    :subscriber-map="subscriberMap"
                    :device-preferences="true"
                    @keys-changed="keysSave"
                />
            </div>
        </div>
    </csc-page-sticky-tabs>
</template>

<script>
import useValidate from '@vuelidate/core'
import CscListSpinner from 'components/CscListSpinner'
import CscPageStickyTabs from 'components/CscPageStickyTabs'
import CscInputButtonReset from 'components/form/CscInputButtonReset'
import CscInputButtonSave from 'components/form/CscInputButtonSave'
import CscPbxDeviceConfig from 'components/pages/PbxConfiguration/CscPbxDeviceConfig'
import CscPbxModelSelect from 'components/pages/PbxConfiguration/CscPbxModelSelect'
import { showGlobalError, showToast } from 'src/helpers/ui'
import { customMacAddress, noWhitespace } from 'src/helpers/validation'
import { RequestState } from 'src/store/common'
import { errorMessages } from 'src/validators'
import {
    mapActions,
    mapGetters,
    mapMutations,
    mapState
} from 'vuex'
export default {
    name: 'CscPagePbxDeviceDetails',
    components: {
        CscPageStickyTabs,
        CscInputButtonSave,
        CscInputButtonReset,
        CscPbxModelSelect,
        CscPbxDeviceConfig,
        CscListSpinner

    },
    props: {
        initialTab: {
            type: String,
            default: 'preferences'
        },
        device: {
            type: Object,
            default: null
        }
    },
    emits: ['model-select-opened'],
    data () {
        return {
            changes: null,
            id: this.$route.params.id,
            selectedTab: this.initialTab,
            v$: useValidate()
        }
    },
    computed: {
        isIdentifierValid () {
            return noWhitespace(this.changes?.identifier) && customMacAddress(this.changes?.identifier)
        },
        identifierErrorMessage () {
            if (!noWhitespace(this.changes?.identifier)) {
                return errorMessages.noWhitespace()
            }
            return customMacAddress(this.changes?.identifier) ? '' : errorMessages.customMacAddress()
        },
        selectedModelId () {
            return this.deviceProfileMap[this.changes?.profile_id]?.device_id ?? null
        },
        // the serial number is only used by Grandstream GDMS models
        isGdmsModel () {
            const model = this.deviceModelMap[this.selectedModelId]
            return model?.bootstrap_method === 'redirect_grandstream_gdms'
        },
        isSerialNumberValid () {
            return (this.changes?.serial_number || '').length <= 64
        },
        serialNumberErrorMessage () {
            return this.isSerialNumberValid
                ? ''
                : this.$t('{field} must have at most {maxLength} letters', {
                    field: this.$t('Serial number'),
                    maxLength: 64
                })
        },
        ...mapState('pbxDevices', [
            'deviceSelected',
            'deviceUpdateError',
            'devicePreferencesUpdateError',
            'deviceUpdateState',
            'devicePreferencesUpdateState',
            'devicePreferencesSelected',
            'devicePreferencesListState',
            'devicePreferencesError',
            'deviceMapById'
        ]),
        ...mapState('pbx', [
            'deviceProfileList',
            'deviceProfileMap',
            'deviceProfileListState',
            'deviceModelImageMap',
            'deviceModelMap',
            'subscriberList',
            'subscriberMap',
            'subscriberListState',
            'subscriberListError'
        ]),
        ...mapGetters('pbx', [
            'getSubscriberOptions',
            'isSubscribersRequesting'
        ]),
        ...mapGetters('pbxDevices', [
            'getDeviceUpdateToastMessage',
            'getDevicePreferencesUpdateToastMessage',
            'isDeviceLoading',
            'isDevicePreferencesLoading'
        ]),
        deviceModel () {
            if (!this.deviceSelected?.profile_id) {
                return {}
            }

            const profileId = this.deviceSelected.profile_id
            const deviceProfile = this.deviceProfileMap[profileId]

            if (!deviceProfile) {
                return {}
            }

            if (!deviceProfile.device_id) {
                return {}
            }

            const deviceId = deviceProfile.device_id
            const deviceModel = this.deviceModelMap[deviceId]

            if (!deviceModel) {
                return {}
            }

            return deviceModel
        },
        deviceModelImage () {
            if (!this.deviceSelected?.profile_id) {
                return null
            }

            const profileId = this.deviceSelected.profile_id
            const deviceProfile = this.deviceProfileMap[profileId]
            if (!deviceProfile) {
                return null
            }

            if (!deviceProfile.device_id) {
                return null
            }

            const deviceId = deviceProfile.device_id
            const deviceModelImage = this.deviceModelImageMap[deviceId]

            if (!deviceModelImage) {
                return null
            }

            return deviceModelImage
        },
        tabs () {
            return [
                {
                    label: this.$t('Preferences'),
                    value: 'preferences',
                    icon: 'perm_phone_msg'
                }
            ]
        },
        isLoading () {
            return this.isDeviceLoading(this.id)
        },
        isLoadingPreferences () {
            return this.isDevicePreferencesLoading(this.devicePreferencesSelected?.id)
        },
        hasStationNameChanged () {
            return this.changes.station_name !== this.deviceSelected?.station_name
        },
        hasIdentifierChanged () {
            return this.changes.identifier !== this.deviceSelected?.identifier
        },
        hasSerialNumberChanged () {
            return (this.changes.serial_number || '') !== (this.deviceSelected?.serial_number || '')
        },
        hasProfileChanged () {
            return this.changes.profile_id !== this.deviceSelected?.profile_id
        },
        hasDeviceModelImage () {
            if (!this.deviceSelected || !this.deviceSelected.profile_id) {
                return false
            }

            const profileMap = this.deviceProfileMap[this.deviceSelected.profile_id]
            if (!profileMap || !profileMap.device_id) {
                return false
            }

            return !!this.deviceModelImageMap[profileMap.device_id]
        },
        imageUrl () {
            if (this.modelImage && this.modelImage.url) {
                return this.modelImage.url
            }
            return null
        },
        hasAdminNameChanged () {
            return this.changes.admin_name !== this.devicePreferencesSelected?.admin_name
        },
        hasAdminPasswordChanged () {
            return this.changes.admin_pass !== this.devicePreferencesSelected?.admin_pass
        }
    },
    watch: {
        $route: {
            async handler (to) {
                this.id = to.params.id
                this.changes = null
                this.collapseDevice()
                await this.getData(this.id)
            }
        },
        deviceSelected (device, oldDevice) {
            this.changes = this.refreshChanges(
                device?.id === oldDevice?.id
                    ? this.getDeviceData(oldDevice, this.devicePreferencesSelected)
                    : null
            )
        },
        selectedModelId (modelId) {
            if (modelId && !this.deviceModelMap[modelId]) {
                this.loadDeviceModel({
                    type: 'model',
                    deviceId: modelId
                })
            }
        },
        devicePreferencesSelected (preferences, oldPreferences) {
            this.changes = this.refreshChanges(
                preferences?.id === oldPreferences?.id
                    ? this.getDeviceData(this.deviceSelected, oldPreferences)
                    : null
            )
        },
        deviceUpdateState (state) {
            if (state === RequestState.succeeded) {
                showToast(this.getDeviceUpdateToastMessage)
            } else if (state === RequestState.failed) {
                showGlobalError(this.deviceUpdateError)
            }
        },
        devicePreferencesUpdateState (state) {
            if (state === RequestState.succeeded) {
                showToast(this.getDevicePreferencesUpdateToastMessage)
            } else if (state === RequestState.failed) {
                showGlobalError(this.devicePreferencesUpdateError)
            }
        },
        devicePreferencesListState (state) {
            if (state === RequestState.failed) {
                showGlobalError(this.devicePreferencesError)
            }
        },
        subscriberListState (state) {
            if (state === RequestState.failed) {
                showGlobalError(this.subscriberListError)
            }
        }
    },
    async created () {
        if (this.deviceProfileList.length === 0) {
            await this.loadProfiles()
            await this.loadProfileThumbnails()
        }

        await this.getData(this.id)
    },
    methods: {
        ...mapMutations('pbxDevices', [
            'expandDevice',
            'expandDevicePreferences',
            'collapseDevice'
        ]),
        ...mapActions('pbxDevices', [
            'setDeviceKeys',
            'updateDevice',
            'setAdminName',
            'setAdminPassword',
            'setGui',
            'setUserConfig',
            'setFW',
            'loadDevicePreferences',
            'loadDevice'
        ]),
        ...mapActions('pbx', [
            'loadSubscribers',
            'loadDeviceModel',
            'loadProfiles',
            'loadProfileThumbnails'

        ]),
        async getData (deviceId) {
            await Promise.all([
                this.loadDevice(deviceId),
                this.loadDevicePreferences(deviceId)
            ])
            const device = this.deviceMapById[deviceId]
            if (!device) {
                return
            }

            const deviceProfileId = device.profile_id
            const deviceProfile = this.deviceProfileMap[deviceProfileId]

            if (deviceProfile && deviceProfile.device_id) {
                await this.loadDeviceModel({
                    type: 'all',
                    deviceId: deviceProfile.device_id
                })
            }

            this.expandDevice(deviceId)
            this.expandDevicePreferences(deviceId)
            this.loadSubscribers()
        },
        getDeviceData (device = this.deviceSelected, preferences = this.devicePreferencesSelected) {
            if (!device) {
                return null
            }

            return {
                station_name: device.station_name,
                identifier: device.identifier,
                serial_number: device.serial_number || '',
                profile_id: device.profile_id,
                admin_name: preferences?.admin_name || undefined,
                admin_pass: preferences?.admin_pass || undefined,
                web_gui_dis: preferences?.web_gui_dis || false,
                user_conf_priority: preferences?.user_conf_priority || false,
                FW_upg_dis: preferences?.FW_upg_dis || false
            }
        },
        refreshChanges (previousData) {
            const data = this.getDeviceData()
            if (!data || !this.changes || !previousData) {
                return data
            }
            Object.keys(data).forEach((field) => {
                if (this.changes[field] !== previousData[field]) {
                    data[field] = this.changes[field]
                }
            })
            return data
        },
        resetStationName () {
            this.changes.station_name = this.deviceSelected?.station_name
        },
        resetIdentifier () {
            this.changes.identifier = this.deviceSelected?.identifier
        },
        resetSerialNumber () {
            this.changes.serial_number = this.deviceSelected?.serial_number || ''
        },
        resetAdminName () {
            this.changes.admin_name = this.devicePreferencesSelected?.admin_name
        },
        resetAdminPassword () {
            this.changes.admin_pass = this.devicePreferencesSelected?.admin_pass
        },
        selectedProfile (profileId) {
            this.changes.profile_id = profileId
        },
        resetProfile () {
            this.changes.profile_id = this.deviceSelected?.profile_id
        },
        selectTab (tabName) {
            if (this.selectedTab !== tabName) {
                this.forceTabReload(tabName)
            }
        },
        forceTabReload (tabName) {
            this.selectedTab = tabName
        },
        keysSave (keys) {
            this.setDeviceKeys({
                deviceId: this.deviceSelected?.id,
                keys
            })
        },
        saveStationName () {
            if (this.hasStationNameChanged) {
                this.updateDevice({
                    deviceId: this.deviceSelected?.id,
                    fields: {
                        station_name: this.changes.station_name
                    }
                })
            }
        },
        saveDeviceIdentity () {
            const serialNumberChanged = this.isGdmsModel && this.hasSerialNumberChanged
            if ((this.hasIdentifierChanged && !this.isIdentifierValid) ||
                (serialNumberChanged && !this.isSerialNumberValid)) {
                return
            }
            const fields = {}
            if (this.hasIdentifierChanged) {
                fields.identifier = this.changes.identifier
            }
            if (serialNumberChanged) {
                fields.serial_number = this.changes.serial_number
            }
            if (this.hasProfileChanged) {
                fields.profile_id = this.changes.profile_id
            }
            if (Object.keys(fields).length === 0) {
                return
            }
            this.updateDevice({
                deviceId: this.deviceSelected?.id,
                fields
            }).then(() => {
                const newProfile = this.deviceProfileMap[fields.profile_id]
                if (newProfile && newProfile.device_id) {
                    this.loadDeviceModel({
                        type: 'all',
                        deviceId: newProfile.device_id
                    })
                }
            })
        },
        saveAdminName () {
            if (this.hasAdminNameChanged) {
                this.setAdminName({
                    deviceId: this.deviceSelected?.id,
                    adminName: this.changes.admin_name
                })
            }
        },
        saveAdminPassword () {
            if (this.hasAdminPasswordChanged) {
                this.setAdminPassword({
                    deviceId: this.deviceSelected?.id,
                    adminPassword: this.changes.admin_pass
                })
            }
        },
        changeGui () {
            this.setGui({
                deviceId: this.deviceSelected?.id,
                webGui: this.changes.web_gui_dis
            })
        },
        changeUserConfig () {
            this.setUserConfig({
                deviceId: this.deviceSelected?.id,
                userConf: this.changes.user_conf_priority
            })
        },
        changeFW () {
            this.setFW({
                deviceId: this.deviceSelected?.id,
                FWupg: this.changes.FW_upg_dis
            })
        }
    }
}
</script>
<style>
.no-wrap {
    flex-wrap: nowrap;
}
</style>
