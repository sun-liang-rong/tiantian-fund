<template>
  <div class="holdings-page">
    <n-page-header title="持仓管理">
      <template #extra>
        <n-button type="primary" @click="showAddDialog = true">
          新增持仓
        </n-button>
      </template>
    </n-page-header>

    <n-card style="margin-top: 16px">
      <n-data-table
        :columns="columns"
        :data="holdingStore.list"
        :loading="holdingStore.loading"
        :row-key="row => row.id"
      />
    </n-card>

    <n-modal v-model:show="showAddDialog" preset="dialog" title="新增持仓" style="width: 500px">
      <n-form ref="formRef" :model="formData" :rules="rules" label-placement="left" label-width="100">
        <n-form-item label="基金代码" path="fundCode">
          <n-input
            v-model:value="formData.fundCode"
            placeholder="输入6位基金代码"
            :maxlength="6"
            @blur="validateFundCode"
          />
          <template v-if="validating">
            <n-spin size="small" style="margin-left: 8px" />
            <span style="color: #999; margin-left: 4px">校验中...</span>
          </template>
          <template v-else-if="fundName">
            <span style="color: #52c41a; margin-left: 8px">{{ fundName }}</span>
          </template>
        </n-form-item>

        <n-form-item label="份额" path="shares">
          <n-input-number v-model:value="formData.shares" :min="0" :precision="2" />
        </n-form-item>

        <n-form-item label="成本价" path="costPrice">
          <n-input-number v-model:value="formData.costPrice" :min="0" :precision="4" />
        </n-form-item>

        <n-form-item label="买入日期" path="buyDate">
          <n-date-picker v-model:value="buyDateTimestamp" type="date" />
        </n-form-item>

        <n-divider />

        <n-collapse>
          <n-collapse-item title="成本计算器" name="calculator">
            <n-space vertical>
              <n-form-item label="投入金额">
                <n-input-number v-model:value="calcInput" :min="0" :precision="2" />
              </n-form-item>
              <n-form-item label="确认份额">
                <n-input-number v-model:value="calcShares" :min="0" :precision="2" />
              </n-form-item>
              <n-form-item label="手续费率">
                <n-input-number v-model:value="calcFeeRate" :min="0" :max="100" :precision="2">
                  <template #suffix>%</template>
                </n-input-number>
              </n-form-item>
              <n-button @click="calculateCost">计算成本价</n-button>
              <n-form-item v-if="calcResult" label="计算结果">
                <span style="color: #2080f0; font-weight: bold">{{ calcResult.toFixed(4) }} 元/份</span>
              </n-form-item>
            </n-space>
          </n-collapse-item>
        </n-collapse>
      </n-form>

      <template #action>
        <n-space>
          <n-button @click="showAddDialog = false">取消</n-button>
          <n-button type="primary" @click="submitForm" :loading="submitting">确认</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h, onMounted } from 'vue'
import { NPageHeader, NButton, NCard, NDataTable, NModal, NForm, NFormItem, NInput, NInputNumber, NDatePicker, NDivider, NCollapse, NCollapseItem, NSpace, NSpin, NTag, NPopconfirm } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { useHoldingStore } from '@/modules/holdings/stores'
import { useRealtimeStore } from '@/modules/realtime/stores'
import { fetchFundList } from '@/shared/api'
import type { HoldingRecord } from '@/shared/types'

const holdingStore = useHoldingStore()
const realtimeStore = useRealtimeStore()

const showAddDialog = ref(false)
const formRef = ref()
const submitting = ref(false)
const validating = ref(false)
const fundName = ref('')
const allFunds = ref<Map<string, string>>(new Map())

const formData = ref({
  fundCode: '',
  shares: 0,
  costPrice: 0,
  buyDate: ''
})

const buyDateTimestamp = ref(Date.now())

const calcInput = ref(0)
const calcShares = ref(0)
const calcFeeRate = ref(0)
const calcResult = ref(0)

const rules = {
  fundCode: { required: true, message: '请输入基金代码', trigger: 'blur' },
  shares: { required: true, type: 'number', message: '请输入份额', trigger: 'blur' },
  costPrice: { required: true, type: 'number', message: '请输入成本价', trigger: 'blur' }
}

const columns: DataTableColumns<HoldingRecord> = [
  { title: '基金代码', key: 'fundCode' },
  { title: '基金名称', key: 'fundName' },
  {
    title: '份额',
    key: 'shares',
    render: row => row.shares.toFixed(2)
  },
  {
    title: '成本价',
    key: 'costPrice',
    render: row => row.costPrice.toFixed(4)
  },
  {
    title: '估算净值',
    key: 'gsz',
    render: row => {
      const est = realtimeStore.getEstimation(row.fundCode)
      if (!est || est.gsz === 0) return '--'
      return est.gsz.toFixed(4)
    }
  },
  {
    title: '估算涨跌',
    key: 'gszzl',
    render: row => {
      const est = realtimeStore.getEstimation(row.fundCode)
      if (!est) return '--'
      const color = est.gszzl >= 0 ? '#f5222d' : '#52c41a'
      const sign = est.gszzl >= 0 ? '+' : ''
      return h(NTag, { color: { color, textColor: color }, bordered: false }, () => `${sign}${est.gszzl.toFixed(2)}%`)
    }
  },
  {
    title: '估算收益',
    key: 'profit',
    render: row => {
      const est = realtimeStore.getEstimation(row.fundCode)
      if (!est || est.gsz === 0) return '--'
      const profit = row.shares * (est.gsz - est.dwjz)
      const color = profit >= 0 ? '#f5222d' : '#52c41a'
      return h('span', { style: { color } }, `${profit >= 0 ? '+' : ''}${profit.toFixed(2)}`)
    }
  },
  {
    title: '操作',
    key: 'actions',
    render: row => h(NPopconfirm, {
      onPositiveClick: () => holdingStore.removeHolding(row.id)
    }, {
      trigger: () => h(NButton, { type: 'error', size: 'small' }, () => '删除'),
      default: () => '确认删除此持仓？'
    })
  }
]

async function validateFundCode() {
  if (formData.value.fundCode.length !== 6) return

  const localName = allFunds.value.get(formData.value.fundCode)
  if (localName) {
    fundName.value = localName
    return
  }

  validating.value = true
  try {
    const funds = await fetchFundList()
    for (const f of funds) {
      allFunds.value.set(f.fund_code, f.fund_name)
    }
    const name = allFunds.value.get(formData.value.fundCode)
    fundName.value = name || ''
  } catch (e) {
    console.error('Failed to validate fund code:', e)
  } finally {
    validating.value = false
  }
}

function calculateCost() {
  if (calcInput.value > 0 && calcShares.value > 0) {
    const fee = calcInput.value * (calcFeeRate.value / 100)
    const actualCost = calcInput.value - fee
    calcResult.value = actualCost / calcShares.value
    formData.value.costPrice = calcResult.value
    formData.value.shares = calcShares.value
  }
}

async function submitForm() {
  try {
    await formRef.value?.validate()

    submitting.value = true

    const buyDate = new Date(buyDateTimestamp.value)
    const dateStr = `${buyDate.getFullYear()}-${(buyDate.getMonth() + 1).toString().padStart(2, '0')}-${buyDate.getDate().toString().padStart(2, '0')}`

    await holdingStore.createHolding({
      fundCode: formData.value.fundCode,
      fundName: fundName.value,
      shares: formData.value.shares,
      costPrice: formData.value.costPrice,
      totalCost: formData.value.shares * formData.value.costPrice,
      buyDate: dateStr
    })

    showAddDialog.value = false
    formData.value = { fundCode: '', shares: 0, costPrice: 0, buyDate: '' }
    fundName.value = ''
  } catch (e) {
    console.error('Form validation failed:', e)
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  await holdingStore.loadHoldings()

  try {
    const funds = await fetchFundList()
    for (const f of funds) {
      allFunds.value.set(f.fund_code, f.fund_name)
    }
  } catch (e) {
    console.error('Failed to load fund list:', e)
  }

  realtimeStore.startAutoRefresh()
})
</script>

<style scoped>
.holdings-page {
  padding: 16px;
}
</style>