<template>
    <csc-list-item
        ref="listItem"
        icon="dialpad"
        :expanded="expanded"
        @toggle="toggle"
    >
        <template
            #title
        >
            <csc-list-item-title>
                {{ $t('Slot') }}: {{ personalSlot.slot }}
            </csc-list-item-title>
            <q-slide-transition>
                <csc-list-item-subtitle
                    v-if="!expanded"
                >
                    {{ $t('Destination') }}: {{ personalSlot.destination }}
                </csc-list-item-subtitle>
            </q-slide-transition>
        </template>
        <template #menu>
            <csc-list-menu-item
                icon="delete"
                icon-color="negative"
                data-cy="csc-pbx-auto-attendant-delete"
                @click="confirmRowDeletion"
            >
                {{ $t('Remove') }}
            </csc-list-menu-item>
        </template>
        <template
            #body
        >
            <q-input
                v-model="newDestination"
                :label="$t('Destination')"
                data-cy="csc-pbx-auto-attendant-destination"
                :error="v$.newDestination.$errors.length > 0"
                :error-message="errorMessage"
                @keyup.enter="save"
                @update:model-value="valueChanged"
            >
                <template
                    v-if="hasDestinationChanged"
                    #append
                >
                    <csc-input-button-save
                        v-if="newDestination !== '' && newDestination !== null"
                        data-cy="csc-pbx-auto-attendant-input-save"
                        @click.stop="save"
                    />
                    <csc-input-button-reset
                        v-if="!addNewSlot"
                        data-cy="csc-pbx-auto-attendant-input-reset"
                        @click.stop="resetSlotDestination"
                    />
                </template>
            </q-input>
        </template>
    </csc-list-item>
</template>

<script>
import useValidate from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import CscListItem from 'components/CscListItem'
import CscListItemSubtitle from 'components/CscListItemSubtitle'
import CscListItemTitle from 'components/CscListItemTitle'
import CscListMenuItem from 'components/CscListMenuItem'
import CscRemoveDialog from 'components/CscRemoveDialog'
import CscInputButtonReset from 'components/form/CscInputButtonReset'
import CscInputButtonSave from 'components/form/CscInputButtonSave'
import { noWhitespace } from 'src/helpers/validation'
import { errorMessages } from 'src/validators'
export default {
    name: 'CscPbxSettingsAutoAttendant',
    components: {
        CscInputButtonSave,
        CscInputButtonReset,
        CscListItem,
        CscListItemTitle,
        CscListItemSubtitle,
        CscListMenuItem
    },
    props: {
        personalSlot: {
            type: Object,
            default: null
        },
        addNewSlot: {
            type: Boolean,
            default: false
        }
    },
    emits: ['remove', 'save', 'edit', 'reset'],
    data () {
        return {
            expanded: this.addNewSlot,
            hasDestinationChanged: false,
            newDestination: this.personalSlot.destination,
            currentDestination: this.personalSlot.destination,
            v$: useValidate()
        }
    },
    validations: {
        newDestination: {
            required,
            noWhitespace
        }
    },
    computed: {
        errorMessage () {
            const errorsTab = this.v$.newDestination.$errors
            if (errorsTab && errorsTab.length > 0) {
                if (errorsTab.some((error) => error.$validator === 'noWhitespace')) {
                    return errorMessages.noWhitespace()
                }
                if (errorsTab[0].$validator === 'required') {
                    return this.$t('Destination must not be empty')
                }
            }
            return ''
        }
    },
    mounted () {
        this.emitter.$on('all-slots-saved', this.onAllSlotsSaved)
    },
    beforeUnmount () {
        this.emitter.$off('all-slots-saved', this.onAllSlotsSaved)
    },
    methods: {
        onAllSlotsSaved () {
            if (this.expanded) {
                this.toggle()
            }
            this.newDestination = this.personalSlot.destination
            this.currentDestination = this.personalSlot.destination
            this.hasDestinationChanged = this.newDestination !== this.currentDestination
        },
        confirmRowDeletion () {
            if (!this.addNewSlot) {
                this.$q.dialog({
                    component: CscRemoveDialog,
                    componentProps: {
                        title: this.$t('Delete slot?'),
                        message: this.$t('You are about to delete slot {slot}', { slot: this.personalSlot.slot })
                    }
                }).onOk(() => {
                    this.remove()
                })
            } else {
                this.remove()
            }
        },
        remove () {
            this.$emit('remove', this.personalSlot.slot)
        },
        save () {
            if (this.personalSlot.destination !== '' && noWhitespace(this.newDestination)) {
                this.$emit('save')
            }
        },
        toggle () {
            this.expanded = !this.expanded
            this.newDestination = this.personalSlot.destination
        },
        valueChanged () {
            this.v$.newDestination.$touch()
            this.hasDestinationChanged = this.newDestination !== this.currentDestination
            this.$emit('edit', this.newDestination, this.personalSlot.slot)
        },
        resetSlotDestination () {
            this.$emit('reset', this.personalSlot.slot)
            this.newDestination = this.personalSlot.destination
            this.hasDestinationChanged = false
        }
    }
}
</script>
