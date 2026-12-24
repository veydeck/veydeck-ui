<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import {
  VeyButton,
  VeySplitButton,
  VeyInput,
  VeySwitch,
  VeyTag,
  VeyIcon,
  VeyCard,
  VeyCheckbox,
  VeyEmpty,
  VeyAlert,
  VeyLoading,
  VeyBreadcrumb,
  VeyBreadcrumbItem,
  VeyToast,
  VeyTooltip,
  ToastItem,
  VeyDescriptions,
  VeyFormItem,
  VeyTabs,
  VeyMenu,
  VeySidebar,
  VeyToolbar,
  VeyActionMenu,
  VeyDialog,
  VeyDrawer,
  VeyModal,
  VeyPagination,
  VeySelect,
  VeyTable,
  type VeyTableSort,
  type VeyTableColumn,
  VeyDateTimeRangePicker,
  VeyLocaleProvider,
  type VeyLocalePack,
} from "@veydeck/vue";

import DemoSection from "./DemoSection.vue";
import { pages, menuDemo, statuses } from "../../playground-shared/menu-demo";
import { components, observeCatalog } from "../../playground-shared/catalog";
import { version } from "../../packages/vue/package.json";
import {
  applyTheme,
  initialTheme,
  frameworks,
  switchFramework,
} from "../../playground-shared/site";
import "../../playground-shared/catalog.css";
const activeAnchor = ref<string>(components[0].id);
let cleanup: (() => void) | undefined;
onMounted(() => {
  cleanup = observeCatalog((id) => {
    activeAnchor.value = id;
  });
});
onBeforeUnmount(() => cleanup?.());
const textVal = ref("Hello Veydeck UI");
const demoPassword = ref("");
const switchVal = ref(true);
const checkboxVal = ref(false);
const loadingVal = ref(false);
/** 每个示例独立计时，页面卸载时清理定时器。 */
function useButtonDemo() {
  const loading = ref(false);
  let timer: number | undefined;
  onBeforeUnmount(() => window.clearTimeout(timer));
  function start() {
    if (loading.value) return;
    loading.value = true;
    timer = window.setTimeout(() => {
      loading.value = false;
    }, 2000);
  }
  return [loading, start] as const;
}
const [textBusy, startTextDemo] = useButtonDemo();
const [iconBusy, startIconDemo] = useButtonDemo();

// Dialog / Drawer / Modal trigger states
const dialogVisible = ref(false);
const drawerVisible = ref(false);
const modalVisible = ref(false);

// Pagination & Select states
const currentPageVal = ref(1);
const totalPagesVal = ref(10);
const selectVal = ref("opt1");
const selectOptions = [
  {
    value: "opt1",
    label: "主要通信节点 (Primary)",
    hint: "运行主力防火墙策略",
  },
  { value: "opt2", label: "备用节点 A (Backup A)" },
  {
    value: "opt3",
    label: "只读节点 B (Readonly B)",
    disabled: true,
    hint: "处于离线维护状态",
  },
];

// Table mock data and columns
const tableData = ref([
  {
    id: "1",
    name: "网络边界防火墙 A",
    ip: "10.0.1.100",
    status: "active",
    traffic: "1.2 Gbps",
    mbps: 1200,
  },
  {
    id: "2",
    name: "数据中心路由器 B",
    ip: "10.0.2.1",
    status: "active",
    traffic: "850 Mbps",
    mbps: 850,
  },
  {
    id: "3",
    name: "入侵检测系统 C",
    ip: "10.0.5.50",
    status: "maintenance",
    traffic: "0 bps",
    mbps: 0,
  },
]);

const tableSort = ref<VeyTableSort>({ sortBy: null, sortOrder: null });
const tableColumns: VeyTableColumn<(typeof tableData.value)[number]>[] = [
  { prop: "name", label: "节点名称", width: "200px", sortable: true },
  { prop: "ip", label: "节点 IP", width: "150px", sortable: true },
  {
    prop: "traffic",
    label: "当前流量",
    width: "120px",
    sortable: true,
    sortMethod: (a, b) => a.mbps - b.mbps,
  },
  {
    prop: "status",
    slot: "status",
    label: "运行状态",
    width: "120px",
    sortable: true,
  },
  { slot: "actions", label: "操作", width: "100px" },
];

// Date picker states
const rangeVal = ref({
  startAt: new Date(2025, 4, 20, 9, 30).getTime(),
  endAt: new Date(2025, 4, 20, 10, 30).getTime(),
});

const rangeLocale = ref("zh-CN");
const customLocale: VeyLocalePack = {
  locale: "en-GB",
  weekStartsOn: 1,
  messages: { common: { empty: "Nothing to display" } },
};

// Tabs active state
const activeTab = ref("tab1");
const tabsList = [
  { label: "基础配置", name: "tab1" },
  { label: "高级设置", name: "tab2" },
  { label: "只读历史", name: "tab3", disabled: true },
];
const requestView = ref("request");
const requestViews = [
  { label: "请求", name: "request" },
  { label: "响应", name: "response" },
];
const requestSection = ref("query");
const requestSections = [
  { label: "查询参数", name: "query" },
  { label: "请求头", name: "headers" },
  { label: "请求体", name: "body" },
];
const requestExamples: Record<string, string> = {
  query: "limit=20",
  headers: "Accept: application/json",
  body: '{ "name": "example" }',
};

// Menu active state & categories
const activeMenu = ref("catalog"),
  category = ref("all"),
  query = ref(""),
  status = ref("all"),
  listSettingsOpen = ref(false),
  compactRows = ref(false);
const demo = computed(() =>
  menuDemo(activeMenu.value, category.value, query.value, status.value),
);
// Descriptions items & mock data
const descItems = [
  { label: "服务名称", value: "Security Core Services" },
  { label: "当前版本", value: "v2.4.12-release" },
  { label: "状态", slot: "status" },
  { label: "节点数", value: 8, span: 1 },
  {
    label: "备注信息",
    value:
      "This cluster runs core node authentication and firewall dispatch policies.",
    span: 2,
  },
];
const descData = {
  statusText: "正常运行",
};

// ActionMenu actions list
const actionsList = [
  {
    label: "启动服务",
    icon: "status-running",
    className: "app-btn-start",
    handler: () => {
      addToast("success", "指令已发送", "服务启动指令下发成功。");
    },
  },
  {
    label: "暂停服务",
    icon: "settings",
    className: "app-btn-stop",
    handler: () => {
      addToast("warning", "指令已发送", "服务暂停指令下发成功。");
    },
  },
  {
    label: "删除容器",
    icon: "trash",
    className: "app-btn-delete",
    handler: () => {
      addToast("error", "删除警告", "此操作无法撤销。");
    },
  },
];

function triggerLoading() {
  loadingVal.value = true;
  setTimeout(() => {
    loadingVal.value = false;
  }, 2000);
}

// Toast demonstration state
const toasts = ref<ToastItem[]>([]);

function addToast(type: ToastItem["type"], title: string, message: string) {
  const id = Math.random().toString(36).substring(2, 9);
  toasts.value.push({ id, type, title, message });

  // Auto-remove in 3s
  setTimeout(() => {
    removeToast(id);
  }, 3000);
}

function removeToast(id: string) {
  toasts.value = toasts.value.filter((t) => t.id !== id);
}

// Theme switching logic
const theme = ref(initialTheme());
const themeLabel = computed(() =>
  theme.value === "dark" ? "切换到浅色主题" : "切换到深色主题",
);
applyTheme(theme.value);

function toggleTheme() {
  theme.value = theme.value === "dark" ? "light" : "dark";
  applyTheme(theme.value);
}
</script>

<template>
  <div data-page="playground" class="playground-wrapper">
    <header class="playground-header">
      <h1>
        Veydeck UI
        <a
          class="package-version"
          title="查看更新日志"
          href="https://github.com/veydeck/veydeck-ui/blob/main/packages/vue/CHANGELOG.md"
          target="_blank"
          rel="noopener noreferrer"
          >v{{ version }}</a
        >
      </h1>
      <div class="playground-header-actions">
        <div class="framework-switch">
          <VeySelect
            model-value="vue"
            :options="frameworks"
            aria-label="切换框架"
            @update:model-value="switchFramework"
          />
        </div>
        <button
          type="button"
          class="header-icon"
          :aria-label="themeLabel"
          :title="themeLabel"
          @click="toggleTheme"
        >
          <VeyIcon :name="theme === 'dark' ? 'sun' : 'moon'" :size="20" />
        </button>
        <a
          class="header-icon"
          href="https://github.com/veydeck/veydeck-ui"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Veydeck UI GitHub 仓库"
          title="在 GitHub 上查看源码"
          ><VeyIcon name="github" :size="21"
        /></a>
      </div>
    </header>

    <div class="playground-layout">
      <aside class="component-anchor-sidebar" data-ui="component-anchor-menu">
        <div class="component-anchor-title">
          组件目录 <span>{{ components.length }}</span>
        </div>
        <nav aria-label="组件目录" class="component-anchor-nav">
          <a
            v-for="item in components"
            :key="item.id"
            :href="`#component-${item.id}`"
            :class="{ active: activeAnchor === item.id }"
            :aria-current="activeAnchor === item.id ? 'location' : undefined"
          >
            <span>{{ item.name }}</span>
            <span>{{ item.label }}</span>
          </a>
        </nav>
      </aside>

      <main class="playground-content">
        <DemoSection slug="button">
          <div class="row">
            <VeyButton type="primary">主要按钮 (Primary)</VeyButton>
            <VeyButton type="secondary">次要按钮 (Secondary)</VeyButton>
            <VeyButton type="danger">危险按钮 (Danger)</VeyButton>
            <VeyButton type="warning">警告按钮 (Warning)</VeyButton>
            <VeyButton type="info">信息按钮 (Info)</VeyButton>
          </div>
          <div class="row">
            <VeyButton type="primary" size="small">小型按钮</VeyButton>
            <VeyButton type="primary">默认按钮</VeyButton>
            <VeyButton type="primary" size="large">大型按钮</VeyButton>
            <VeyButton type="primary" disabled>禁用按钮</VeyButton>
            <VeyButton
              type="primary"
              data-ui="demo-next"
              :loading="textBusy"
              @click="startTextDemo"
              >下一步</VeyButton
            >
            <VeyButton
              data-ui="demo-refresh"
              aria-label="刷新"
              title="刷新"
              :loading="iconBusy"
              @click="startIconDemo"
              ><VeyIcon name="refresh" :size="16"
            /></VeyButton>
          </div>
          <div class="row">
            <VeySplitButton
              label="发送"
              menu-label="发送选项"
              :actions="[
                {
                  label: '发送并下载',
                  handler: () =>
                    addToast('success', '下载', '已触发下载操作。'),
                },
              ]"
              @click="addToast('success', '发送', '已触发发送操作。')"
            />
            <VeySplitButton label="发送" disabled :actions="[]" />
          </div>
        </DemoSection>
        <DemoSection slug="input">
          <div
            class="row"
            style="
              flex-direction: column;
              align-items: stretch;
              max-width: 400px;
            "
          >
            <div class="form-item">
              <label>常规文本输入框</label>
              <VeyInput v-model="textVal" placeholder="请输入内容" />
              <span class="hint">当前输入值: {{ textVal }}</span>
            </div>

            <div class="form-item">
              <label>密码输入框</label>
              <VeyInput
                v-model="demoPassword"
                aria-label="密码输入框"
                type="password"
                show-password
                placeholder="请输入测试密码"
              />
            </div>

            <div class="form-item">
              <label>多行文本输入框</label>
              <VeyInput
                v-model="textVal"
                type="textarea"
                :rows="3"
                placeholder="请输入详细描述"
              />
            </div>
          </div>
        </DemoSection>
        <DemoSection slug="switch">
          <div class="row">
            <VeySwitch v-model="switchVal" active-text="系统功能开关" />
            <VeySwitch :model-value="false" disabled active-text="禁用未激活" />
            <VeySwitch :model-value="true" disabled active-text="禁用激活" />
          </div>
        </DemoSection>
        <DemoSection slug="tag">
          <div class="row">
            <VeyTag type="default">默认标签</VeyTag>
            <VeyTag type="primary">主要标签</VeyTag>
            <VeyTag type="success">成功标签</VeyTag>
            <VeyTag type="warning">警告标签</VeyTag>
            <VeyTag type="danger">危险标签</VeyTag>
            <VeyTag type="info">信息标签</VeyTag>
          </div>
        </DemoSection>
        <DemoSection slug="icon">
          <div class="row icons-grid">
            <div class="icon-item">
              <VeyIcon name="desktop" :size="24" />
              <span>desktop</span>
            </div>
            <div class="icon-item">
              <VeyIcon name="settings" :size="24" />
              <span>settings</span>
            </div>
            <div class="icon-item">
              <VeyIcon name="lock" :size="24" />
              <span>lock</span>
            </div>
            <div class="icon-item">
              <VeyIcon name="trash" :size="24" />
              <span>trash</span>
            </div>
            <div class="icon-item">
              <VeyIcon name="terminal" :size="24" />
              <span>terminal</span>
            </div>
            <div class="icon-item">
              <VeyIcon name="copy" :size="24" />
              <span>copy</span>
            </div>
            <div class="icon-item">
              <VeyIcon name="error" :size="24" />
              <span>error</span>
            </div>
            <div class="icon-item">
              <VeyIcon name="status-running" :size="24" />
              <span>running</span>
            </div>
          </div>
        </DemoSection>
        <DemoSection slug="card">
          <div class="row" style="align-items: stretch">
            <VeyCard style="width: 280px" shadow="always">
              <template #header>总是显示阴影 (always)</template>
              <div>这是卡片主体内容，遵循 VDL 设计规范。</div>
            </VeyCard>
            <VeyCard style="width: 280px" shadow="hover">
              <template #header>悬浮显示阴影 (hover)</template>
              <div>鼠标悬浮时才显示卡片投影效果。</div>
            </VeyCard>
            <VeyCard style="width: 280px" shadow="never">
              <template #header>从不显示阴影 (never)</template>
              <div>纯扁平无阴影样式的卡片容器。</div>
            </VeyCard>
          </div>
        </DemoSection>
        <DemoSection slug="checkbox">
          <div class="row">
            <VeyCheckbox v-model="checkboxVal">
              默认复选框 (值: {{ checkboxVal }})
            </VeyCheckbox>
            <VeyCheckbox :model-value="true" disabled> 禁用已勾选 </VeyCheckbox>
            <VeyCheckbox :model-value="false" disabled>
              禁用未勾选
            </VeyCheckbox>
          </div>
        </DemoSection>
        <DemoSection slug="alert">
          <div
            class="row"
            style="flex-direction: column; align-items: stretch; gap: 16px"
          >
            <VeyAlert
              type="info"
              show-icon
              title="提示信息"
              description="这是一条普通的提示信息横幅。"
            />
            <VeyAlert
              type="success"
              show-icon
              title="成功提示"
              description="操作已成功完成，系统已更新。"
              closable
            />
            <VeyAlert
              type="warning"
              show-icon
              title="警告提示"
              description="此操作可能影响系统的正常运行，请谨慎操作。"
            />
            <VeyAlert
              type="error"
              show-icon
              title="错误提示"
              description="系统连接超时，请检查网络设置后重试。"
              closable
            />
          </div>
        </DemoSection>
        <DemoSection slug="empty">
          <VeyEmpty description="自定义暂无数据文案">
            <template #extra>
              <VeyButton type="primary" size="small">重新加载</VeyButton>
            </template>
          </VeyEmpty>
          <details>
            <summary>局部语言和自定义语言包</summary>
            <VeyLocaleProvider locale="en"><VeyEmpty /></VeyLocaleProvider>
            <VeyLocaleProvider :locale="customLocale"
              ><VeyEmpty
            /></VeyLocaleProvider>
          </details>
        </DemoSection>
        <DemoSection slug="loading">
          <div class="row">
            <VeyCard style="width: 320px">
              <template #header>加载中遮罩</template>
              <VeyLoading :loading="loadingVal" text="正在加载…">
                <div style="padding: 40px 20px; text-align: center">
                  <p>点击下方按钮体验局部 Loading 遮罩</p>
                  <VeyButton
                    type="primary"
                    size="small"
                    @click="triggerLoading"
                  >
                    触发 2 秒 Loading
                  </VeyButton>
                </div>
              </VeyLoading>
            </VeyCard>
            <VeyCard style="width: 320px">
              <template #header>覆盖层级回归</template>
              <div
                data-ui="qa-loading-cover"
                style="
                  position: relative;
                  height: 96px;
                  overflow: hidden;
                  border: 1px solid var(--vdl-border-default);
                  border-radius: var(--vdl-radius-md);
                  background: var(--vdl-bg-muted);
                "
              >
                <div
                  data-slot="sticky-content"
                  style="
                    position: sticky;
                    top: 0;
                    z-index: 30;
                    height: 40px;
                    display: grid;
                    place-items: center;
                    color: var(--vdl-text-primary);
                    background: var(--vdl-bg-panel);
                  "
                >
                  高层级粘性内容
                </div>
                <VeyLoading loading cover text="正在加载..." />
              </div>
            </VeyCard>
          </div>
        </DemoSection>
        <DemoSection slug="breadcrumb">
          <VeyBreadcrumb>
            <VeyBreadcrumbItem>首页</VeyBreadcrumbItem>
            <VeyBreadcrumbItem>系统管理</VeyBreadcrumbItem>
            <VeyBreadcrumbItem>安全配置</VeyBreadcrumbItem>
          </VeyBreadcrumb>
        </DemoSection>
        <DemoSection slug="tooltip">
          <div class="row">
            <VeyTooltip
              data-ui="qa-tooltip"
              text="这里是上方的提示内容"
              position="top"
            >
              <VeyButton size="small">上方提示</VeyButton>
            </VeyTooltip>
            <VeyTooltip text="这里是下方的提示内容" position="bottom">
              <VeyButton size="small">下方提示</VeyButton>
            </VeyTooltip>
            <VeyTooltip text="这里是左侧的提示内容" position="left">
              <VeyButton size="small">左侧提示</VeyButton>
            </VeyTooltip>
            <VeyTooltip text="这里是右侧的提示内容" position="right">
              <VeyButton size="small">右侧提示</VeyButton>
            </VeyTooltip>
            <VeyTooltip
              data-ui="qa-tooltip-follow-cursor"
              text="提示会跟随鼠标移动"
              follow-cursor
            >
              <VeyButton size="small">跟随鼠标</VeyButton>
            </VeyTooltip>
          </div>
        </DemoSection>
        <DemoSection slug="toast">
          <div class="row">
            <VeyButton
              type="primary"
              size="small"
              @click="
                addToast(
                  'success',
                  '成功通知',
                  '这是一条操作成功的消息提示，3秒后自动消失。',
                )
              "
            >
              触发成功通知
            </VeyButton>
            <VeyButton
              type="danger"
              size="small"
              @click="
                addToast('error', '错误通知', '系统遭遇异常，请查看审计日志。')
              "
            >
              触发错误通知
            </VeyButton>
            <VeyButton
              type="warning"
              size="small"
              @click="
                addToast(
                  'warning',
                  '警告通知',
                  '磁盘空间不足，请及时清理缓存文件。',
                )
              "
            >
              触发警告通知
            </VeyButton>
            <VeyButton
              type="info"
              size="small"
              @click="
                addToast(
                  'info',
                  '常规通知',
                  '系统于今晚 24:00 进行常规维护升级。',
                )
              "
            >
              触发常规通知
            </VeyButton>
          </div>
          <!-- Real time toast renderer -->
          <VeyToast :toasts="toasts" @close="removeToast" />
        </DemoSection>
        <DemoSection slug="tabs">
          <VeyTabs data-ui="qa-tabs" v-model="activeTab" :tabs="tabsList" />
          <div style="padding: 12px 0">
            <p
              v-if="activeTab === 'tab1'"
              style="font-size: 13px; color: var(--vdl-text-secondary)"
            >
              [基础配置] 标签页激活。可在此查看常用设置。
            </p>
            <p
              v-else-if="activeTab === 'tab2'"
              style="font-size: 13px; color: var(--vdl-text-secondary)"
            >
              [高级设置] 标签页激活。可以在此处设置高吞吐防火墙规则。
            </p>
          </div>

          <h4 class="tabs-demo-title">面板与内容标签</h4>
          <div class="tabs-demo-panel" data-ui="qa-tabs-panel-demo">
            <VeyTabs
              v-model="requestView"
              variant="panel"
              :tabs="requestViews"
            />
            <div class="tabs-demo-content">
              <template v-if="requestView === 'request'">
                <VeyTabs
                  v-model="requestSection"
                  variant="inline"
                  :tabs="requestSections"
                />
                <pre>{{ requestExamples[requestSection] }}</pre>
              </template>
              <VeyEmpty
                v-else
                class="tabs-demo-empty"
                description="发送请求后在这里查看响应"
              />
            </div>
          </div>
        </DemoSection>
        <DemoSection slug="action-menu">
          <div class="row">
            <VeyActionMenu
              data-ui="qa-action-menu"
              :actions="actionsList"
              label="管理操作"
            />
          </div>
        </DemoSection>
        <DemoSection slug="menu">
          <div class="layout-demo">
            <VeySidebar aria-label="套件中心">
              <VeyMenu
                aria-label="页面"
                data-ui="qa-menu"
                v-model="activeMenu"
                :items="pages"
              />
              <VeyMenu
                aria-label="分类"
                data-ui="qa-categories"
                v-model="category"
                :items="demo.groups"
              />
              <template #footer
                ><VeyButton
                  aria-label="列表设置"
                  title="列表设置"
                  @click="listSettingsOpen = true"
                  ><VeyIcon name="settings" :size="16" /></VeyButton
              ></template>
            </VeySidebar>
            <div
              class="layout-demo-main"
              :class="{ 'is-compact': compactRows }"
            >
              <VeyToolbar aria-label="筛选套件">
                <template #search
                  ><VeyInput
                    v-model="query"
                    aria-label="搜索套件"
                    placeholder="搜索套件"
                /></template>
                <template #filters
                  ><VeySelect
                    v-model="status"
                    aria-label="套件状态"
                    :options="statuses"
                /></template>
                <template #actions
                  ><VeyButton
                    @click="
                      query = '';
                      status = 'all';
                      category = 'all';
                    "
                    >重置筛选</VeyButton
                  ></template
                >
              </VeyToolbar>
              <div
                v-for="suite in demo.results"
                :key="suite.name"
                class="layout-demo-result"
              >
                <span>{{ suite.name }}</span
                ><small>{{
                  suite.status === "installed" ? "已安装" : "可安装"
                }}</small>
              </div>
              <VeyEmpty
                v-if="!demo.results.length"
                description="没有匹配的套件"
              />
            </div>
          </div>
          <VeyDialog
            title="列表设置"
            :visible="listSettingsOpen"
            width="360px"
            @close="listSettingsOpen = false"
          >
            <VeySwitch v-model="compactRows" active-text="紧凑行距" />
          </VeyDialog>
        </DemoSection>
        <DemoSection slug="descriptions">
          <VeyDescriptions
            :items="descItems"
            :data="descData"
            :column="2"
            border
          >
            <template #status="{ data }">
              <VeyTag type="success">{{ data?.statusText }}</VeyTag>
            </template>
          </VeyDescriptions>
        </DemoSection>
        <DemoSection slug="form-item">
          <VeyFormItem
            data-ui="qa-form-error"
            label="目标节点地址"
            required
            hint="请填写合法的 IPv4/IPv6 节点通信地址"
            error="示例错误：请输入合法的节点地址"
          >
            <VeyInput v-model="textVal" placeholder="例如 192.168.1.100" />
          </VeyFormItem>
          <VeyFormItem
            label="启用节点自动备份"
            hint="每天凌晨 02:00 自动冷备份"
          >
            <VeySwitch :model-value="true" />
          </VeyFormItem>
        </DemoSection>
        <DemoSection slug="dialog">
          <div class="row">
            <VeyButton
              data-ui="qa-open-dialog"
              type="primary"
              @click="dialogVisible = true"
              >打开对话框 (Dialog)</VeyButton
            >
          </div>
          <VeyDialog
            data-ui="qa-dialog"
            :visible="dialogVisible"
            title="安全审计详情"
            width="550px"
            @close="dialogVisible = false"
          >
            <div style="display: flex; flex-direction: column; gap: 12px">
              <p>
                这里是对话框的主体内容，支持溢出自动滚动。您可以在这里放置复杂的表单或详情数据：
              </p>
              <VeyDescriptions
                :items="[
                  { label: '审计对象', value: 'API Gateway /auth' },
                  { label: '威胁等级', value: 'CRITICAL' },
                  { label: '拦截策略', value: 'DROP CONNECTION' },
                ]"
                :column="1"
                border
              />
            </div>
            <template #footer>
              <VeyButton size="small" @click="dialogVisible = false"
                >关闭</VeyButton
              >
              <VeyButton
                type="primary"
                size="small"
                @click="
                  addToast('success', '审计确认', '审计数据已存档');
                  dialogVisible = false;
                "
              >
                确认并封禁
              </VeyButton>
            </template>
          </VeyDialog>
        </DemoSection>
        <DemoSection slug="drawer">
          <div class="row">
            <VeyButton
              data-ui="qa-open-drawer"
              type="secondary"
              @click="drawerVisible = true"
              >打开右侧抽屉 (Drawer)</VeyButton
            >
          </div>
          <VeyDrawer
            data-ui="qa-drawer"
            v-model="drawerVisible"
            title="集群高级策略配置"
            width="450px"
            @close="drawerVisible = false"
          >
            <div style="display: flex; flex-direction: column; gap: 20px">
              <p>
                侧边抽屉通常用于复杂表单的配置，如网关策略、负载均衡参数等。
              </p>
              <VeyFormItem
                label="通信加密级别"
                hint="建议在生产环境启用 TLS 1.3"
              >
                <div
                  style="
                    border: 1px solid var(--vdl-border-default);
                    border-radius: var(--vdl-radius-md);
                    padding: 8px 12px;
                    font-size: 13px;
                    background-color: var(--vdl-bg-muted);
                    color: var(--vdl-text-muted);
                  "
                >
                  TLS 1.3 (默认)
                </div>
              </VeyFormItem>
              <VeyFormItem
                label="最大并发连接数"
                hint="超过此连接数将进行流量限速"
              >
                <VeyInput v-model="textVal" placeholder="例如 10000" />
              </VeyFormItem>
              <VeyFormItem label="启用 IP 白名单机制">
                <VeySwitch v-model="switchVal" />
              </VeyFormItem>
            </div>
            <template #footer>
              <VeyButton size="small" @click="drawerVisible = false"
                >取消</VeyButton
              >
              <VeyButton
                type="primary"
                size="small"
                @click="
                  addToast('success', '保存成功', '高级配置已生效');
                  drawerVisible = false;
                "
              >
                保存策略
              </VeyButton>
            </template>
          </VeyDrawer>
        </DemoSection>
        <DemoSection slug="modal">
          <div class="row">
            <VeyButton type="danger" @click="modalVisible = true"
              >打开模态框 (Modal)</VeyButton
            >
          </div>
          <VeyModal
            :visible="modalVisible"
            title="系统警告"
            message="您确定要彻底删除该容器及其绑定的数据卷吗？此操作属于敏感高危操作，可能会导致宿主机数据丢失，且无法撤销。"
            type="danger"
            confirm-text="强制删除"
            cancel-text="暂不删除"
            @confirm="
              addToast('error', '删除成功', '容器已强制销毁');
              modalVisible = false;
            "
            @cancel="modalVisible = false"
          />
        </DemoSection>
        <DemoSection slug="select">
          <div style="width: 100%; max-width: 320px">
            <VeyFormItem
              label="通信通道选择"
              hint="请选择当前要审计的网络通信通道"
            >
              <VeySelect
                data-ui="qa-select"
                v-model="selectVal"
                :options="selectOptions"
                @option-disabled="
                  (opt) =>
                    addToast('warning', '选项禁用', `${opt.label} 当前不可选`)
                "
              />
            </VeyFormItem>
            <span style="font-size: 12px; color: var(--vdl-text-muted)">
              当前选中值:
              <VeyTag type="primary" size="small">{{ selectVal }}</VeyTag>
            </span>
          </div>
        </DemoSection>
        <DemoSection slug="pagination">
          <div
            style="
              display: flex;
              align-items: center;
              gap: 20px;
              flex-wrap: wrap;
            "
          >
            <VeyPagination
              data-ui="qa-pagination"
              :current-page="currentPageVal"
              :total-pages="totalPagesVal"
              @page-change="
                (page) => {
                  currentPageVal = page;
                  addToast('info', '页面切换', `已导航至第 ${page} 页`);
                }
              "
            />
            <span style="font-size: 12px; color: var(--vdl-text-muted)">
              当前页数:
              <VeyTag type="success" size="small"
                >{{ currentPageVal }} / {{ totalPagesVal }}</VeyTag
              >
            </span>
          </div>
        </DemoSection>
        <DemoSection slug="date-time-range-picker">
          <div class="row range-language">
            <span>组件语言</span>
            <VeyButton
              size="small"
              data-ui="qa-locale-switch"
              @click="rangeLocale = rangeLocale === 'zh-CN' ? 'en-US' : 'zh-CN'"
              >{{
                rangeLocale === "zh-CN" ? "切换到 English" : "切换到简体中文"
              }}</VeyButton
            >
          </div>
          <div
            data-ui="qa-range-container"
            style="width: 100%; max-width: 450px"
          >
            <VeyFormItem
              label="统计时间范围 (DateTimeRangePicker)"
              hint="点击输入框选择自定义的时间窗口"
            >
              <VeyDateTimeRangePicker
                data-ui="qa-date-time-range"
                :locale="rangeLocale"
                v-model="rangeVal"
                @apply="
                  (val) => addToast('success', '时间范围已应用', `已选中范围。`)
                "
              />
            </VeyFormItem>
          </div>
        </DemoSection>
        <DemoSection slug="table">
          <div style="width: 100%">
            <label
              style="
                font-size: 13px;
                color: var(--vdl-text-secondary);
                font-weight: 500;
                display: block;
                margin-bottom: 12px;
              "
            >
              自研数据表格 (VeyTable)
            </label>
            <VeyTable
              data-ui="qa-table"
              row-key="id"
              v-model:sort-by="tableSort.sortBy"
              v-model:sort-order="tableSort.sortOrder"
              :data="tableData"
              :columns="tableColumns"
              border
            >
              <template #status="{ row }">
                <VeyTag :type="row.status === 'active' ? 'success' : 'warning'">
                  {{ row.status === "active" ? "正常运行" : "正在维护" }}
                </VeyTag>
              </template>
              <template #actions="{ row }">
                <VeyButton
                  type="primary"
                  size="small"
                  @click="
                    addToast('info', '节点操作', `正在连接到 ${row.name}`)
                  "
                >
                  管理
                </VeyButton>
              </template>
            </VeyTable>
          </div>

          <!-- Empty table demo -->
          <div style="width: 100%">
            <label
              style="
                font-size: 13px;
                color: var(--vdl-text-secondary);
                font-weight: 500;
                display: block;
                margin-bottom: 12px;
              "
            >
              表格无数据占位状态 (VeyTable Empty)
            </label>
            <VeyTable
              :data="[]"
              :columns="tableColumns"
              border
              empty-text="当前网段内未发现可用的安全通信节点。"
            />
          </div>
        </DemoSection>
      </main>
    </div>
  </div>
</template>
