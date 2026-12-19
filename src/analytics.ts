type Action = 'add_record_click' | 'edit_record_click' | 'delete_record_click' | 'month_picker_click' | 'record_filter_click' | 'set_budget_click' | 'nav_overview' | 'nav_analysis' | 'nav_savings' | 'nav_records'
type AnalyticsWindow = Window & { dataLayer?: IArguments[] }
const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim()
let enabled = false

function tag(..._args: unknown[]) {
  const analytics = window as AnalyticsWindow
  ;(analytics.dataLayer ||= []).push(arguments)
}

export function startAnalytics() {
  if (enabled || !GA_ID || !/^G-[A-Z0-9]+$/.test(GA_ID)) return
  enabled = true
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.append(script)
  tag('js', new Date())
  const page = { page_location: location.origin + location.pathname, page_title: '日常預算規劃器', page_referrer: '' }
  tag('config', GA_ID, { ...page, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false })
  tag('event', 'page_view', page)
}

export function track(action: Action) {
  if (enabled) tag('event', 'feature_click', { feature_name: action })
}
